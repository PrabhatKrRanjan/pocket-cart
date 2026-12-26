import { Types } from 'mongoose';
import { OrderModel, type OrderEntity } from './order.model.js';

export class OrderRepository {
  async create(data: Omit<OrderEntity, '_id' | 'createdAt' | 'updatedAt'>): Promise<OrderEntity> {
    const created = await OrderModel.create(data);
    return created.toObject() as OrderEntity;
  }

  async findPaginated(
    filter: Record<string, unknown>,
    skip: number,
    limit: number,
  ): Promise<{ docs: OrderEntity[]; total: number }> {
    const [docs, total] = await Promise.all([
      OrderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean<OrderEntity[]>(),
      OrderModel.countDocuments(filter),
    ]);
    return { docs, total };
  }

  async findLeanByNumberOrId(orderNumberOrId: string): Promise<OrderEntity | null> {
    return Types.ObjectId.isValid(orderNumberOrId)
      ? OrderModel.findById(orderNumberOrId).lean<OrderEntity | null>()
      : OrderModel.findOne({ orderNumber: orderNumberOrId.toUpperCase() }).lean<OrderEntity | null>();
  }

  async findDocByNumberOrId(orderNumberOrId: string) {
    return Types.ObjectId.isValid(orderNumberOrId)
      ? OrderModel.findById(orderNumberOrId)
      : OrderModel.findOne({ orderNumber: orderNumberOrId.toUpperCase() });
  }

  async hasUserPurchasedProduct(userId: string, productId: Types.ObjectId): Promise<boolean> {
    const found = await OrderModel.exists({
      userId: new Types.ObjectId(userId),
      status: { $ne: 'CANCELLED' },
      'items.productId': productId,
    });
    return Boolean(found);
  }

  async getStatusSummary(): Promise<Array<{ _id: string; count: number; revenueCents: number }>> {
    return OrderModel.aggregate<{ _id: string; count: number; revenueCents: number }>([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenueCents: {
            $sum: { $cond: [{ $eq: ['$status', 'CANCELLED'] }, 0, '$pricing.totalCents'] },
          },
        },
      },
    ]);
  }

  async findRecent(limit = 6): Promise<OrderEntity[]> {
    return OrderModel.find().sort({ createdAt: -1 }).limit(limit).lean<OrderEntity[]>();
  }
}
