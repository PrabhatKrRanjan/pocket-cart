import { Types } from 'mongoose';
import { SellerModel, type SellerEntity } from './seller.model.js';

export class SellerRepository {
  findAll(): Promise<SellerEntity[]> {
    return SellerModel.find().sort({ verified: -1, rating: -1 }).lean<SellerEntity[]>();
  }

  findById(id: string): Promise<SellerEntity | null> {
    if (!Types.ObjectId.isValid(id)) return Promise.resolve(null);
    return SellerModel.findById(id).lean<SellerEntity | null>();
  }

  findByIds(ids: string[]): Promise<SellerEntity[]> {
    const valid = ids.filter((id) => Types.ObjectId.isValid(id));
    if (valid.length === 0) return Promise.resolve([]);
    return SellerModel.find({ _id: { $in: valid } }).lean<SellerEntity[]>();
  }

  async create(
    data: Omit<SellerEntity, '_id' | 'createdAt' | 'updatedAt'>,
  ): Promise<SellerEntity> {
    const doc = await SellerModel.create(data);
    return doc.toObject() as SellerEntity;
  }

  update(
    id: string,
    patch: Partial<Omit<SellerEntity, '_id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<SellerEntity | null> {
    if (!Types.ObjectId.isValid(id)) return Promise.resolve(null);
    return SellerModel.findByIdAndUpdate(id, { $set: patch }, { new: true }).lean<SellerEntity | null>();
  }

  async delete(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) return false;
    const res = await SellerModel.findByIdAndDelete(id);
    return Boolean(res);
  }
}
