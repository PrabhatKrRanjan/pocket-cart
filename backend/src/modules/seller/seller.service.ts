import { NotFoundError } from '../../utils/AppError.js';
import { slugify } from '../../utils/commerce.js';
import type { SellerRepository } from './seller.repository.js';
import { toSellerDTO, type SellerDTO } from './seller.types.js';

export class SellerService {
  constructor(private readonly repo: SellerRepository) {}

  async list(): Promise<SellerDTO[]> {
    const docs = await this.repo.findAll();
    return docs.map(toSellerDTO);
  }

  async getById(id: string): Promise<SellerDTO> {
    const doc = await this.repo.findById(id);
    if (!doc) throw new NotFoundError('Seller');
    return toSellerDTO(doc);
  }

  async getMapByIds(ids: string[]): Promise<Map<string, SellerDTO>> {
    const docs = await this.repo.findByIds(ids);
    const map = new Map<string, SellerDTO>();
    for (const doc of docs) map.set(String(doc._id), toSellerDTO(doc));
    return map;
  }

  async create(input: {
    name: string;
    slug?: string;
    tagline?: string;
    rating?: number;
    reviewCount?: number;
    totalOrders?: number;
    verified?: boolean;
    dispatchCity?: string;
    responseTime?: string;
    returnPolicy?: string;
    warrantySummary?: string;
  }): Promise<SellerDTO> {
    const doc = await this.repo.create({
      name: input.name,
      slug: input.slug ? slugify(input.slug) : slugify(input.name),
      ownerUserId: null,
      tagline: input.tagline ?? 'Verified marketplace merchant',
      rating: input.rating ?? 4.6,
      reviewCount: input.reviewCount ?? 120,
      totalOrders: input.totalOrders ?? 450,
      verified: input.verified ?? true,
      dispatchCity: input.dispatchCity ?? 'Bengaluru',
      responseTime: input.responseTime ?? 'Replies within 15 mins',
      returnPolicy: input.returnPolicy ?? '7-day easy replacement & return',
      warrantySummary: input.warrantySummary ?? '1-year seller protection',
    });
    return toSellerDTO(doc);
  }

  async update(
    id: string,
    patch: Partial<{
      name: string;
      slug: string;
      tagline: string;
      rating: number;
      reviewCount: number;
      totalOrders: number;
      verified: boolean;
      dispatchCity: string;
      responseTime: string;
      returnPolicy: string;
      warrantySummary: string;
    }>,
  ): Promise<SellerDTO> {
    const cleanPatch = { ...patch, ...(patch.slug ? { slug: slugify(patch.slug) } : {}) };
    const updated = await this.repo.update(id, cleanPatch);
    if (!updated) throw new NotFoundError('Seller');
    return toSellerDTO(updated);
  }

  async delete(id: string): Promise<void> {
    const removed = await this.repo.delete(id);
    if (!removed) throw new NotFoundError('Seller');
  }
}
