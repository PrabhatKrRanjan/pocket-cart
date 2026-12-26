import { Types } from 'mongoose';
import { WishlistModel } from './wishlist.model.js';

export class WishlistRepository {
  async findLeanByUserId(userId: string) {
    return WishlistModel.findOne({ userId: new Types.ObjectId(userId) }).lean();
  }

  async findDocByUserId(userId: string) {
    return WishlistModel.findOne({ userId: new Types.ObjectId(userId) });
  }

  async createWithItem(userId: string, productId: string, sellerId?: string) {
    return WishlistModel.create({
      userId: new Types.ObjectId(userId),
      items: [
        {
          productId: new Types.ObjectId(productId),
          sellerId:
            sellerId && Types.ObjectId.isValid(sellerId) ? new Types.ObjectId(sellerId) : null,
          addedAt: new Date(),
        },
      ],
    });
  }

  async removeItem(userId: string, productId: string): Promise<void> {
    await WishlistModel.updateOne(
      { userId: new Types.ObjectId(userId) },
      { $pull: { items: { productId: new Types.ObjectId(productId) } } },
    );
  }
}
