import { Types } from 'mongoose';
import type { UserRole } from '../../config/constants.js';
import type { CountryCode, CurrencyCode } from '../../config/currencies.js';
import { UserModel, type AddressSubdoc, type UserEntity } from './user.model.js';

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  country: CountryCode;
  currency: CurrencyCode;
  phone?: string;
}

export class UserRepository {
  async findById(id: string): Promise<UserEntity | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return UserModel.findById(id).lean<UserEntity | null>();
  }

  async findByEmailWithPassword(email: string): Promise<UserEntity | null> {
    return UserModel.findOne({ email: email.toLowerCase() })
      .select('+passwordHash')
      .lean<UserEntity | null>();
  }

  async existsByEmail(email: string): Promise<boolean> {
    const doc = await UserModel.exists({ email: email.toLowerCase() });
    return Boolean(doc);
  }

  async create(input: CreateUserInput): Promise<UserEntity> {
    const created = await UserModel.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      role: input.role,
      country: input.country,
      currency: input.currency,
      phone: input.phone ?? '',
    });
    return created.toObject() as UserEntity;
  }

  async updateProfile(
    id: string,
    patch: {
      name?: string;
      phone?: string;
      avatarUrl?: string;
      country?: CountryCode;
      currency?: CurrencyCode;
    },
  ): Promise<UserEntity | null> {
    return UserModel.findByIdAndUpdate(id, { $set: patch }, { new: true }).lean<UserEntity | null>();
  }

  async addAddress(id: string, address: Omit<AddressSubdoc, '_id'>): Promise<UserEntity | null> {
    const user = await UserModel.findById(id);
    if (!user) return null;
    if (address.isDefault || user.addresses.length === 0) {
      for (const existing of user.addresses) existing.isDefault = false;
      address.isDefault = true;
    }
    user.addresses.push(address);
    await user.save();
    return user.toObject() as UserEntity;
  }

  async updateAddress(
    id: string,
    addressId: string,
    patch: Partial<Omit<AddressSubdoc, '_id'>>,
  ): Promise<UserEntity | null> {
    const user = await UserModel.findById(id);
    if (!user) return null;
    const target = user.addresses.find((a) => String(a._id) === addressId);
    if (!target) return null;
    if (patch.isDefault) {
      for (const existing of user.addresses) existing.isDefault = false;
    }
    Object.assign(target, patch);
    await user.save();
    return user.toObject() as UserEntity;
  }

  async deleteAddress(id: string, addressId: string): Promise<UserEntity | null> {
    const user = await UserModel.findById(id);
    if (!user) return null;
    const idx = user.addresses.findIndex((a) => String(a._id) === addressId);
    if (idx === -1) return null;
    const wasDefault = user.addresses[idx]?.isDefault ?? false;
    user.addresses.splice(idx, 1);
    if (wasDefault && user.addresses[0]) user.addresses[0].isDefault = true;
    await user.save();
    return user.toObject() as UserEntity;
  }
}
