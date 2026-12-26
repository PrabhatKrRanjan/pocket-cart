import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import type { CountryCode } from '../../config/currencies.js';
import { UnauthorizedError } from '../../utils/AppError.js';
import { randomToken, sha256 } from '../../utils/crypto.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import type { UserEntity } from '../user/user.model.js';
import type { UserService } from '../user/user.service.js';
import { toUserDTO, type UserDTO } from '../user/user.types.js';
import type { RefreshTokenRepository } from './refreshToken.repository.js';

export interface ClientMeta {
  userAgent?: string;
  ip?: string;
}

export interface AuthResult {
  user: UserDTO;
  accessToken: string;
  refreshToken: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
let dummyHash: string | undefined;

export class AuthService {
  constructor(
    private readonly users: UserService,
    private readonly tokens: RefreshTokenRepository,
  ) {}

  async register(
    input: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      country?: CountryCode;
      accountType?: 'CUSTOMER' | 'SELLER';
    },
    meta: ClientMeta,
  ): Promise<AuthResult> {
    const user = await this.users.createAccount({
      name: input.name,
      email: input.email,
      password: input.password,
      phone: input.phone,
      country: input.country ?? 'IN',
      role: input.accountType === 'SELLER' ? 'SELLER' : 'CUSTOMER',
    });
    return this.issueTokens(user, meta);
  }

  async login(email: string, password: string, meta: ClientMeta): Promise<AuthResult> {
    const user = await this.users.findByEmailForAuth(email);
    dummyHash ??= await hashPassword(randomToken());
    const valid = await verifyPassword(user?.passwordHash ?? dummyHash, password);
    if (!user || !valid) {
      throw new UnauthorizedError('Invalid email or password.');
    }
    return this.issueTokens(user, meta);
  }

  async refresh(rawToken: string, meta: ClientMeta): Promise<AuthResult> {
    const stored = await this.tokens.findByHash(sha256(rawToken));
    if (!stored) throw new UnauthorizedError('Session expired. Please sign in again.');

    const revokedNow = !stored.revokedAt && (await this.tokens.revokeIfActive(String(stored._id)));
    if (!revokedNow) {
      await this.tokens.revokeFamily(stored.familyId);
      throw new UnauthorizedError('Session invalidated. Please sign in again.');
    }
    if (stored.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedError('Refresh token expired. Please sign in again.');
    }

    const user = await this.users.findEntityById(String(stored.userId));
    if (!user) throw new UnauthorizedError('Account no longer exists.');
    return this.issueTokens(user, meta, stored.familyId);
  }

  async logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    const stored = await this.tokens.findByHash(sha256(rawToken));
    if (stored) await this.tokens.revokeFamily(stored.familyId);
  }

  async me(userId: string): Promise<UserDTO> {
    return this.users.getProfile(userId);
  }

  private async issueTokens(
    user: UserEntity,
    meta: ClientMeta,
    familyId: string = randomUUID(),
  ): Promise<AuthResult> {
    const accessToken = jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
      subject: String(user._id),
      algorithm: 'HS256',
      expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions['expiresIn'],
    });
    const refreshToken = randomToken();
    await this.tokens.create({
      userId: String(user._id),
      familyId,
      tokenHash: sha256(refreshToken),
      expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * DAY_MS),
      userAgent: meta.userAgent?.slice(0, 255),
      ip: meta.ip?.slice(0, 64),
    });

    return { user: toUserDTO(user), accessToken, refreshToken };
  }
}
