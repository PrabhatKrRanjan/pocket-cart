import { BadRequestError } from '../../utils/AppError.js';
import { createProductFromExternal, fetchExternalProducts } from '../../utils/dummyImport.js';
import { toObjectId } from '../../utils/mongo.js';
import type { CategoryService } from '../category/category.service.js';
import type { ChatService } from '../chat/chat.service.js';
import type { OrderService } from '../order/order.service.js';
import type { UpdateOrderStatusInput } from '../order/order.validation.js';
import type { ProductService } from '../product/product.service.js';
import type { CreateProductInput } from '../product/product.validation.js';
import type { SellerService } from '../seller/seller.service.js';
import type { UserService } from '../user/user.service.js';
import type { ImportDummyInput } from './portal.validation.js';

export interface PortalDeps {
  readonly productService: ProductService;
  readonly orderService: OrderService;
  readonly sellerService: SellerService;
  readonly categoryService: CategoryService;
  readonly chatService: ChatService;
  readonly userService: UserService;
}

export class PortalService {
  constructor(private readonly deps: PortalDeps) {}

  async getDashboard() {
    const [totalProducts, lowStockCount, sellers, categories, orderOverview, activeChatRooms] =
      await Promise.all([
        this.deps.productService.countAll(),
        this.deps.productService.countLowStock(8),
        this.deps.sellerService.list(),
        this.deps.categoryService.list(),
        this.deps.orderService.getPortalOverview(6),
        this.deps.chatService.countDistinctRooms(),
      ]);

    return {
      kpis: {
        totalProducts,
        lowStockCount,
        totalOrders: orderOverview.totalOrders,
        revenueCents: orderOverview.revenueCents,
        totalSellers: sellers.length,
        totalCategories: categories.length,
        activeChatRooms,
      },
      statusBreakdown: orderOverview.statusBreakdown,
      recentOrders: orderOverview.recentOrders,
    };
  }

  createProduct(input: CreateProductInput, userId?: string) {
    return this.deps.productService.create(input, userId);
  }

  updateProduct(id: string, input: Partial<CreateProductInput>) {
    return this.deps.productService.update(id, input);
  }

  deleteProduct(id: string) {
    return this.deps.productService.delete(id);
  }

  listOrders(status?: string, q?: string, page = 1, limit = 20) {
    return this.deps.orderService.listAllForPortal(status, q, page, limit);
  }

  async updateOrderStatus(orderId: string, actorUserId: string, patch: UpdateOrderStatusInput) {
    const actor = await this.deps.userService.getProfile(actorUserId);
    return this.deps.orderService.updateStatus(orderId, actor.name, patch);
  }

  createSeller(input: Parameters<SellerService['create']>[0]) {
    return this.deps.sellerService.create(input);
  }

  updateSeller(id: string, patch: Parameters<SellerService['update']>[1]) {
    return this.deps.sellerService.update(id, patch);
  }

  deleteSeller(id: string) {
    return this.deps.sellerService.delete(id);
  }

  createCategory(input: Parameters<CategoryService['create']>[0]) {
    return this.deps.categoryService.create(input);
  }

  updateCategory(id: string, patch: Parameters<CategoryService['update']>[1]) {
    return this.deps.categoryService.update(id, patch);
  }

  deleteCategory(id: string) {
    return this.deps.categoryService.delete(id);
  }

  async importDummyProducts(input: ImportDummyInput, actorUserId?: string) {
    const sellers = await this.deps.sellerService.list();
    if (sellers.length === 0) {
      throw new BadRequestError('Create at least one seller before importing products.');
    }

    let items;
    try {
      items = await fetchExternalProducts(input.source, input.limit, input.category);
    } catch (err) {
      throw new BadRequestError(
        err instanceof Error
          ? err.message
          : `Could not reach ${input.source} API. Check network access or add products manually.`,
      );
    }

    if (input.previewOnly) {
      return { source: input.source, preview: items, importedCount: 0 };
    }

    const sellerIds = sellers.map((s) => toObjectId(s.id, 'seller ID'));
    const actorId = actorUserId ? toObjectId(actorUserId, 'user ID') : null;
    let importedCount = 0;
    let skippedCount = 0;
    const importedTitles: string[] = [];

    for (const item of items) {
      const exists = await this.deps.productService.existsByExternal(input.source, item.externalId);
      if (exists) {
        skippedCount += 1;
        continue;
      }
      const categoryDoc = await this.deps.categoryService.ensureCategoryBySlug(
        item.categoryName,
        item.categorySlug,
        item.categoryImage,
      );
      await createProductFromExternal({
        item,
        source: input.source,
        categoryId: categoryDoc._id,
        categorySlug: categoryDoc.slug,
        categoryName: categoryDoc.name,
        sellerIds,
        offerCount: 3,
        isFeatured: importedCount < 2,
        isSuggested: true,
        createdByUserId: actorId,
      });
      importedCount += 1;
      importedTitles.push(item.title);
    }

    return { source: input.source, importedCount, skippedCount, importedTitles };
  }
}
