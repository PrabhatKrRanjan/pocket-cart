import type { UserRole } from '../../config/constants.js';
import { currencyForCountry, type CountryCode, type CurrencyCode } from '../../config/currencies.js';
import { ConflictError, NotFoundError } from '../../utils/AppError.js';
import { hashPassword } from '../../utils/password.js';
import type { UserEntity } from './user.model.js';
import type { UserRepository } from './user.repository.js';
import { toUserDTO, type AddressDTO, type UserDTO } from './user.types.js';
import type { AddressInput } from './user.validation.js';

export class UserService {
  constructor(private readonly repo: UserRepository) {}

  async createAccount(input: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    country?: CountryCode;
    phone?: string;
  }): Promise<UserEntity> {
    const exists = await this.repo.existsByEmail(input.email);
    if (exists) {
      throw new ConflictError('An account with this email already exists.');
    }
    const country: CountryCode = input.country ?? 'IN';
    const currency: CurrencyCode = currencyForCountry(country);
    const passwordHash = await hashPassword(input.password);
    return this.repo.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role ?? 'CUSTOMER',
      country,
      currency,
      phone: input.phone,
    });
  }

  findByEmailForAuth(email: string): Promise<UserEntity | null> {
    return this.repo.findByEmailWithPassword(email);
  }

  findEntityById(id: string): Promise<UserEntity | null> {
    return this.repo.findById(id);
  }

  async getProfile(id: string): Promise<UserDTO> {
    const user = await this.repo.findById(id);
    if (!user) throw new NotFoundError('User');
    return toUserDTO(user);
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
  ): Promise<UserDTO> {
    const cleanPatch = { ...patch };
    if (cleanPatch.country && !cleanPatch.currency) {
      cleanPatch.currency = currencyForCountry(cleanPatch.country);
    }
    const updated = await this.repo.updateProfile(id, cleanPatch);
    if (!updated) throw new NotFoundError('User');
    return toUserDTO(updated);
  }

  async listAddresses(id: string): Promise<AddressDTO[]> {
    const dto = await this.getProfile(id);
    return dto.addresses;
  }

  async addAddress(id: string, input: AddressInput): Promise<UserDTO> {
    const updated = await this.repo.addAddress(id, input);
    if (!updated) throw new NotFoundError('User');
    return toUserDTO(updated);
  }

  async updateAddress(
    id: string,
    addressId: string,
    patch: Partial<AddressInput>,
  ): Promise<UserDTO> {
    const updated = await this.repo.updateAddress(id, addressId, patch);
    if (!updated) throw new NotFoundError('Address');
    return toUserDTO(updated);
  }

  async deleteAddress(id: string, addressId: string): Promise<UserDTO> {
    const updated = await this.repo.deleteAddress(id, addressId);
    if (!updated) throw new NotFoundError('Address');
    return toUserDTO(updated);
  }
}
