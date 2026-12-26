import { Types } from 'mongoose';
import { CartModel } from './cart.model.js';

export class CartRepository {
  async findLeanByUserId(userId: string) {
    return CartModel.findOne({ userId: new Types.ObjectId(userId) }).lean();
  }

  async findDocByUserId(userId: string) {
    return CartModel.findOne({ userId: new Types.ObjectId(userId) });
  }

  async createWithItem(userId: string, productId: string, sellerId: string, quantity: number) {
    return CartModel.create({
      userId: new Types.ObjectId(userId),
      items: [
        {
          productId: new Types.ObjectId(productId),
          sellerId: new Types.ObjectId(sellerId),
          quantity,
          addedAt: new Date(),
        },
      ],
    });
  }

  async removeItem(userId: string, productId: string, sellerId?: string): Promise<void> {
    const pullQuery =
      sellerId && Types.ObjectId.isValid(sellerId)
        ? { productId: new Types.ObjectId(productId), sellerId: new Types.ObjectId(sellerId) }
        : { productId: new Types.ObjectId(productId) };

    await CartModel.updateOne(
      { userId: new Types.ObjectId(userId) },
      { $pull: { items: pullQuery } },
    );
  }

  async setCoupon(userId: string, code: string | null): Promise<void> {
    await CartModel.updateOne(
      { userId: new Types.ObjectId(userId) },
      { $set: { couponCode: code } },
    );
  }

  async clear(userId: string): Promise<void> {
    await CartModel.updateOne(
      { userId: new Types.ObjectId(userId) },
      { $set: { items: [], couponCode: null } },
    );
  }
}
