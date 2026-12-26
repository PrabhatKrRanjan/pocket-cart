import { Schema, model, type Types } from 'mongoose';
import { USER_ROLES, type UserRole } from '../../config/constants.js';
import { COUNTRY_CODES, CURRENCY_CODES, type CountryCode, type CurrencyCode } from '../../config/currencies.js';

export interface AddressSubdoc {
  _id?: Types.ObjectId;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  district?: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface UserEntity {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  country: CountryCode;
  currency: CurrencyCode;
  phone?: string;
  avatarUrl?: string;
  addresses: AddressSubdoc[];
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<AddressSubdoc>(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 24 },
    line1: { type: String, required: true, trim: true, maxlength: 160 },
    line2: { type: String, trim: true, maxlength: 160, default: '' },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    district: { type: String, trim: true, maxlength: 80, default: '' },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    postalCode: { type: String, required: true, trim: true, maxlength: 20 },
    country: { type: String, required: true, trim: true, maxlength: 60, default: 'India' },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

const userSchema = new Schema<UserEntity>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, default: 'CUSTOMER' },
    country: { type: String, enum: COUNTRY_CODES, default: 'IN' },
    currency: { type: String, enum: CURRENCY_CODES, default: 'INR' },
    phone: { type: String, trim: true, maxlength: 24, default: '' },
    avatarUrl: { type: String, trim: true, default: '' },
    addresses: { type: [addressSchema], default: [] },
  },
  { timestamps: true, versionKey: false },
);

userSchema.index({ role: 1 });

export const UserModel = model<UserEntity>('User', userSchema);
