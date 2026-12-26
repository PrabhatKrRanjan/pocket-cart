import { Types } from 'mongoose';
import { BadRequestError, NotFoundError } from '../../utils/AppError.js';
import { buildMeta, toSkipLimit } from '../../utils/pagination.js';
import type { OrderService } from '../order/order.service.js';
import type { ProductRepository } from '../product/product.repository.js';
import type { UserService } from '../user/user.service.js';
import type { ReviewEntity } from './review.model.js';
import type { ReviewRepository } from './review.repository.js';
import { toReviewDTO, type RatingDistribution, type ReviewDTO } from './review.types.js';

const SORT_MAP: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  helpful: { helpfulCount: -1, createdAt: -1 },
  rating_desc: { rating: -1, createdAt: -1 },
  rating_asc: { rating: 1, createdAt: -1 },
};

export class ReviewService {
  constructor(
    private readonly repo: ReviewRepository,
    private readonly productRepo: ProductRepository,
    private readonly orderService: OrderService,
    private readonly userService: UserService,
  ) {}

  async listForProduct(
    productIdOrSlug: string,
    query: { rating?: number; sort: string; page: number; limit: number },
    currentUserId?: string,
  ) {
    const product = await this.productRepo.findBySlugOrId(productIdOrSlug);
    if (!product) throw new NotFoundError('Product');

    const filter: Record<string, unknown> = query.rating
      ? { productId: product._id, rating: query.rating }
      : { productId: product._id };

    const { skip, limit } = toSkipLimit({ page: query.page, limit: query.limit });
    const [{ items, total }, distribution] = await Promise.all([
      this.repo.findPaginated(filter, SORT_MAP[query.sort] ?? { createdAt: -1 }, skip, limit),
      this.getDistribution(product._id),
    ]);

    return {
      items: items.map((item) => toReviewDTO(item, currentUserId)),
      distribution,
      meta: buildMeta({ page: query.page, limit: query.limit }, total),
    };
  }

  async getDistribution(productId: Types.ObjectId): Promise<RatingDistribution> {
    const rows = await this.repo.aggregateRatings(productId);
    const counts = new Map<number, number>();
    let total = 0;
    let weighted = 0;
    for (const row of rows) {
      counts.set(row._id, row.count);
      total += row.count;
      weighted += row._id * row.count;
    }
    const average = total > 0 ? Number((weighted / total).toFixed(1)) : 0;
    const buckets = [5, 4, 3, 2, 1].map((star) => {
      const count = counts.get(star) ?? 0;
      return { star, count, percent: total > 0 ? Math.round((count / total) * 100) : 0 };
    });
    return { average, total, buckets };
  }

  async create(
    productIdOrSlug: string,
    userId: string,
    input: { rating: number; title: string; comment: string },
  ): Promise<{ review: ReviewDTO; distribution: RatingDistribution }> {
    const product = await this.productRepo.findBySlugOrId(productIdOrSlug);
    if (!product) throw new NotFoundError('Product');

    const [user, verifiedPurchase] = await Promise.all([
      this.userService.getProfile(userId),
      this.orderService.hasUserPurchasedProduct(userId, product._id),
    ]);

    const created = await this.repo.create({
      productId: product._id,
      userId: new Types.ObjectId(userId),
      reviewerName: user.name,
      rating: input.rating,
      title: input.title,
      comment: input.comment,
      verifiedPurchase,
      helpfulCount: 0,
      helpfulBy: [],
    });

    const distribution = await this.getDistribution(product._id);
    await this.productRepo.updateRatingStats(
      String(product._id),
      distribution.average,
      distribution.total,
    );

    return { review: toReviewDTO(created, userId), distribution };
  }

  async toggleHelpful(reviewId: string, userId: string): Promise<ReviewDTO> {
    if (!Types.ObjectId.isValid(reviewId)) throw new BadRequestError('Invalid review ID.');
    const review = await this.repo.findDocById(reviewId);
    if (!review) throw new NotFoundError('Review');

    const existingIdx = review.helpfulBy.indexOf(userId);
    if (existingIdx >= 0) {
      review.helpfulBy.splice(existingIdx, 1);
      review.helpfulCount = Math.max(0, review.helpfulCount - 1);
    } else {
      review.helpfulBy.push(userId);
      review.helpfulCount += 1;
    }
    await review.save();
    return toReviewDTO(review.toObject() as ReviewEntity, userId);
  }
}
