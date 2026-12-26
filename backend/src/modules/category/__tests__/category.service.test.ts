import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '../../../utils/AppError.js';
import type { CategoryRepository } from '../category.repository.js';
import { CategoryService } from '../category.service.js';

describe('CategoryService', () => {
  it('maps live counts from the injected count provider without touching ProductModel', async () => {
    const repo = {
      findAll: vi.fn().mockResolvedValue([
        {
          _id: new Types.ObjectId(),
          name: 'Smartphones',
          slug: 'smartphones',
          parentGroup: 'Electronics',
          description: 'Phones',
          imageUrl: 'https://example.com/p.png',
          bannerTag: 'Hot',
          displayOrder: 1,
          isFeatured: true,
        },
      ]),
    };
    const countProvider = vi.fn().mockResolvedValue(new Map([['smartphones', 16]]));
    const service = new CategoryService(repo as unknown as CategoryRepository, countProvider);

    const list = await service.list();
    expect(list[0]?.productCount).toBe(16);
    expect(countProvider).toHaveBeenCalledOnce();
  });

  it('throws NotFoundError for an unknown slug', async () => {
    const repo = { findBySlug: vi.fn().mockResolvedValue(null) };
    const service = new CategoryService(repo as unknown as CategoryRepository);
    await expect(service.getBySlug('missing')).rejects.toBeInstanceOf(NotFoundError);
  });
});
