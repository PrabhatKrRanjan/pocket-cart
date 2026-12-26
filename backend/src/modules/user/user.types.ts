import type { UserRole } from '../../config/constants.js';
import type { CountryCode, CurrencyCode } from '../../config/currencies.js';
import type { AddressSubdoc, UserEntity } from './user.model.js';

export interface AddressDTO {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  district: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  country: CountryCode;
  currency: CurrencyCode;
  phone: string;
  avatarUrl: string;
  addresses: AddressDTO[];
  createdAt: string;
}

export function toAddressDTO(addr: AddressSubdoc): AddressDTO {
  return {
    id: String(addr._id ?? ''),
    label: addr.label,
    fullName: addr.fullName,
    phone: addr.phone,
    line1: addr.line1,
    line2: addr.line2 ?? '',
    city: addr.city,
    district: addr.district ?? '',
    state: addr.state,
    postalCode: addr.postalCode,
    country: addr.country,
    isDefault: addr.isDefault,
  };
}

export function toUserDTO(user: UserEntity): UserDTO {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    country: user.country ?? 'IN',
    currency: user.currency ?? 'INR',
    phone: user.phone ?? '',
    avatarUrl: user.avatarUrl ?? '',
    addresses: (user.addresses ?? []).map(toAddressDTO),
    createdAt: user.createdAt.toISOString(),
  };
}
