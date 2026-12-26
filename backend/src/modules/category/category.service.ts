import { NotFoundError } from '../../utils/AppError.js';
import { slugify } from '../../utils/commerce.js';
import type { CategoryEntity } from './category.model.js';
import type { CategoryRepository } from './category.repository.js';
import { toCategoryDTO, type CategoryDTO } from './category.types.js';

export type CategoryCountProvider = () => Promise<Map<string, number>>;

export class CategoryService {
  constructor(
    private readonly repo: CategoryRepository,
    private readonly getCategoryCounts: CategoryCountProvider = async () => new Map(),
  ) {}

  async list(): Promise<CategoryDTO[]> {
    const [docs, countMap] = await Promise.all([
      this.repo.findAll(),
      this.getCategoryCounts(),
    ]);
    return docs.map((doc) => toCategoryDTO(doc, countMap.get(doc.slug) ?? 0));
  }

  async getBySlug(slug: string): Promise<CategoryDTO> {
    const doc = await this.repo.findBySlug(slug);
    if (!doc) throw new NotFoundError('Category');
    return toCategoryDTO(doc);
  }

  async ensureCategoryBySlug(name: string, slug: string, imageUrl: string): Promise<CategoryEntity> {
    const existing = await this.repo.findBySlug(slug);
    if (existing) return existing;
    return this.repo.create({
      name,
      slug,
      description: `Curated ${name.toLowerCase()} picks across verified PocketCart sellers.`,
      imageUrl,
      bannerTag: 'New Season',
      displayOrder: 50,
      isFeatured: true,
    });
  }

  async create(input: {
    name: string;
    slug?: string;
    description?: string;
    imageUrl: string;
    bannerTag?: string;
    displayOrder?: number;
    isFeatured?: boolean;
  }): Promise<CategoryDTO> {
    const doc = await this.repo.create({
      name: input.name,
      slug: input.slug ? slugify(input.slug) : slugify(input.name),
      description: input.description ?? '',
      imageUrl: input.imageUrl,
      bannerTag: input.bannerTag ?? '',
      displayOrder: input.displayOrder ?? 0,
      isFeatured: input.isFeatured ?? true,
    });
    return toCategoryDTO(doc);
  }

  async update(
    id: string,
    patch: {
      name?: string;
      slug?: string;
      description?: string;
      imageUrl?: string;
      bannerTag?: string;
      displayOrder?: number;
      isFeatured?: boolean;
    },
  ): Promise<CategoryDTO> {
    const cleanPatch = { ...patch, ...(patch.slug ? { slug: slugify(patch.slug) } : {}) };
    const updated = await this.repo.update(id, cleanPatch);
    if (!updated) throw new NotFoundError('Category');
    return toCategoryDTO(updated);
  }

  async delete(id: string): Promise<void> {
    const removed = await this.repo.delete(id);
    if (!removed) throw new NotFoundError('Category');
  }
}
