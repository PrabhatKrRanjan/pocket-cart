import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/ApiResponse.js';
import type { LocationService } from './location.service.js';

export class LocationController {
  constructor(private readonly service: LocationService) {}

  /**
   * @desc    Look up country, state, district, and localities for a PIN/postal code
   * @route   GET /api/v1/location/pincode/:code
   * @access  Public
   */
  lookupPincode = async (req: Request, res: Response) => {
    const code = String(req.validatedParams?.code ?? req.params.code);
    const country = String(req.validatedQuery?.country ?? 'IN');
    return sendSuccess(res, await this.service.lookupPincode(code, country));
  };
}
