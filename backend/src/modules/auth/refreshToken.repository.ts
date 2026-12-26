import { RefreshTokenModel, type RefreshTokenEntity } from './refreshToken.model.js';

export class RefreshTokenRepository {
  async create(input: {
    userId: string;
    familyId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent?: string;
    ip?: string;
  }): Promise<RefreshTokenEntity> {
    const doc = await RefreshTokenModel.create(input);
    return doc.toObject() as RefreshTokenEntity;
  }

  findByHash(tokenHash: string): Promise<RefreshTokenEntity | null> {
    return RefreshTokenModel.findOne({ tokenHash }).lean<RefreshTokenEntity | null>();
  }

  async revokeIfActive(id: string): Promise<boolean> {
    const res = await RefreshTokenModel.updateOne(
      { _id: id, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    return res.modifiedCount === 1;
  }

  async revokeFamily(familyId: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { familyId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await RefreshTokenModel.updateMany(
      { userId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
  }
}
