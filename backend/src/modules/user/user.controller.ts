import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/ApiResponse.js';
import { UnauthorizedError } from '../../utils/AppError.js';
import type { UserService } from './user.service.js';

function requireUserId(req: Request): string {
  if (!req.user) throw new UnauthorizedError();
  return req.user.id;
}

export class UserController {
  constructor(private readonly service: UserService) {}

  getMe = async (req: Request, res: Response) => {
    const profile = await this.service.getProfile(requireUserId(req));
    return sendSuccess(res, profile);
  };

  updateMe = async (req: Request, res: Response) => {
    const profile = await this.service.updateProfile(requireUserId(req), req.body);
    return sendSuccess(res, profile);
  };

  listAddresses = async (req: Request, res: Response) => {
    const addresses = await this.service.listAddresses(requireUserId(req));
    return sendSuccess(res, addresses);
  };

  addAddress = async (req: Request, res: Response) => {
    const profile = await this.service.addAddress(requireUserId(req), req.body);
    return sendSuccess(res, profile, 201);
  };

  updateAddress = async (req: Request, res: Response) => {
    const addressId = String(req.validatedParams?.addressId ?? req.params.addressId);
    const profile = await this.service.updateAddress(requireUserId(req), addressId, req.body);
    return sendSuccess(res, profile);
  };

  deleteAddress = async (req: Request, res: Response) => {
    const addressId = String(req.validatedParams?.addressId ?? req.params.addressId);
    const profile = await this.service.deleteAddress(requireUserId(req), addressId);
    return sendSuccess(res, profile);
  };
}
