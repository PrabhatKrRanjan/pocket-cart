import { Types } from 'mongoose';
import { CategoryModel, type CategoryEntity } from './category.model.js';

export class CategoryRepository {
  findAll(): Promise<CategoryEntity[]> {
    return CategoryModel.find().sort({ displayOrder: 1, name: 1 }).lean<CategoryEntity[]>();
  }

  findBySlug(slug: string): Promise<CategoryEntity | null> {
    return CategoryModel.findOne({ slug: slug.toLowerCase() }).lean<CategoryEntity | null>();
  }

  findById(id: string): Promise<CategoryEntity | null> {
    if (!Types.ObjectId.isValid(id)) return Promise.resolve(null);
    return CategoryModel.findById(id).lean<CategoryEntity | null>();
  }

  async create(data: Omit<CategoryEntity, '_id' | 'createdAt' | 'updatedAt'>): Promise<CategoryEntity> {
    const doc = await CategoryModel.create(data);
    return doc.toObject() as CategoryEntity;
  }

  async upsertBySlug(
    slug: string,
    data: Omit<CategoryEntity, '_id' | 'createdAt' | 'updatedAt'>,
  ): Promise<CategoryEntity> {
    const doc = await CategoryModel.findOneAndUpdate(
      { slug },
      { $set: data },
      { upsert: true, new: true },
    ).lean<CategoryEntity>();
    return doc;
  }

  update(
    id: string,
    patch: Partial<Omit<CategoryEntity, '_id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<CategoryEntity | null> {
    if (!Types.ObjectId.isValid(id)) return Promise.resolve(null);
    return CategoryModel.findByIdAndUpdate(id, { $set: patch }, { new: true }).lean<CategoryEntity | null>();
  }

  async delete(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await CategoryModel.findByIdAndDelete(id);
    return Boolean(res);
  }
}
