import type { Types } from 'mongoose';
import { ReviewModel, type ReviewEntity } from './review.model.js';

export class ReviewRepository {
  async findPaginated(
    filter: Record<string, unknown>,
    sort: Record<string, 1 | -1>,
    skip: number,
    limit: number,
  ): Promise<{ items: ReviewEntity[]; total: number }> {
    const [items, total] = await Promise.all([
      ReviewModel.find(filter).sort(sort).skip(skip).limit(limit).lean<ReviewEntity[]>(),
      ReviewModel.countDocuments(filter),
    ]);
    return { items, total };
  }

  async aggregateRatings(productId: Types.ObjectId): Promise<Array<{ _id: number; count: number }>> {
    return ReviewModel.aggregate<{ _id: number; count: number }>([
      { $match: { productId } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]);
  }

  async create(data: Omit<ReviewEntity, '_id' | 'createdAt' | 'updatedAt'>): Promise<ReviewEntity> {
    const created = await ReviewModel.create(data);
    return created.toObject() as ReviewEntity;
  }

  async findDocById(reviewId: string) {
    return ReviewModel.findById(reviewId);
  }
}
