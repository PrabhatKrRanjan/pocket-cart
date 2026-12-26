import type { CookieOptions, Request, Response } from 'express';
import { env, isProd } from '../../config/env.js';
import { sendNoContent, sendSuccess } from '../../utils/ApiResponse.js';
import { UnauthorizedError } from '../../utils/AppError.js';
import type { AuthResult, AuthService, ClientMeta } from './auth.service.js';

const COOKIE_NAME = 'refreshToken';
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
  path: '/api/v1/auth',
  maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
};

const metaOf = (req: Request): ClientMeta => ({
  userAgent: req.header('user-agent'),
  ip: req.ip,
});

const readRefreshToken = (req: Request): string | undefined => {
  const cookies = req.cookies as Record<string, string | undefined> | undefined;
  const body = req.body as { refreshToken?: string } | undefined;
  return cookies?.[COOKIE_NAME] ?? body?.refreshToken;
};

export class AuthController {
  constructor(private readonly service: AuthService) {}

  private respond(res: Response, result: AuthResult, status = 200) {
    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions);
    return sendSuccess(res, { user: result.user, accessToken: result.accessToken }, status);
  }

  register = async (req: Request, res: Response) => {
    const result = await this.service.register(req.body, metaOf(req));
    return this.respond(res, result, 201);
  };

  login = async (req: Request, res: Response) => {
    const result = await this.service.login(req.body.email, req.body.password, metaOf(req));
    return this.respond(res, result);
  };

  refresh = async (req: Request, res: Response) => {
    const token = readRefreshToken(req);
    if (!token) throw new UnauthorizedError('Refresh token missing.');
    const result = await this.service.refresh(token, metaOf(req));
    return this.respond(res, result);
  };

  logout = async (req: Request, res: Response) => {
    await this.service.logout(readRefreshToken(req));
    res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
    return sendNoContent(res);
  };

  me = async (req: Request, res: Response) => {
    if (!req.user) throw new UnauthorizedError();
    const user = await this.service.me(req.user.id);
    return sendSuccess(res, user);
  };
}
