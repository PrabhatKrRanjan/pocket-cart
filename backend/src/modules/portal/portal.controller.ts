import type { Request, Response } from 'express';
import { requireUser } from '../../middlewares/authenticate.js';
import { sendNoContent, sendSuccess } from '../../utils/ApiResponse.js';
import { parsePageQuery } from '../../utils/pagination.js';
import type { PortalService } from './portal.service.js';

export class PortalController {
  constructor(private readonly service: PortalService) {}

  /**
   * @desc    Get seller/admin dashboard KPIs and recent orders
   * @route   GET /api/v1/portal/dashboard
   * @access  Seller/Admin
   */
  getDashboard = async (_req: Request, res: Response) =>
    sendSuccess(res, await this.service.getDashboard());

  createProduct = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.createProduct(req.body, req.user?.id), 201);

  updateProduct = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.updateProduct(String(req.params.id), req.body));

  deleteProduct = async (req: Request, res: Response) => {
    await this.service.deleteProduct(String(req.params.id));
    return sendNoContent(res);
  };

  listOrders = async (req: Request, res: Response) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const { page, limit } = parsePageQuery(req.query as Record<string, unknown>);
    const data = await this.service.listOrders(status, q, page, limit);
    return sendSuccess(res, data.items, 200, data.meta);
  };

  updateOrderStatus = async (req: Request, res: Response) =>
    sendSuccess(
      res,
      await this.service.updateOrderStatus(String(req.params.id), requireUser(req).id, req.body),
    );

  createSeller = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.createSeller(req.body), 201);

  updateSeller = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.updateSeller(String(req.params.id), req.body));

  deleteSeller = async (req: Request, res: Response) => {
    await this.service.deleteSeller(String(req.params.id));
    return sendNoContent(res);
  };

  createCategory = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.createCategory(req.body), 201);

  updateCategory = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.updateCategory(String(req.params.id), req.body));

  deleteCategory = async (req: Request, res: Response) => {
    await this.service.deleteCategory(String(req.params.id));
    return sendNoContent(res);
  };

  /**
   * @desc    Preview or import dummy products from DummyJSON or Platzi
   * @route   POST /api/v1/portal/import-dummy
   * @access  Seller/Admin
   */
  importDummy = async (req: Request, res: Response) =>
    sendSuccess(res, await this.service.importDummyProducts(req.body, req.user?.id), 201);
}
