import { AuthController } from './modules/auth/auth.controller.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { AuthService } from './modules/auth/auth.service.js';
import { RefreshTokenRepository } from './modules/auth/refreshToken.repository.js';
import { CartController } from './modules/cart/cart.controller.js';
import { CartRepository } from './modules/cart/cart.repository.js';
import { createCartRouter } from './modules/cart/cart.routes.js';
import { CartService } from './modules/cart/cart.service.js';
import { CategoryController } from './modules/category/category.controller.js';
import { CategoryRepository } from './modules/category/category.repository.js';
import { createCategoryRouter } from './modules/category/category.routes.js';
import { CategoryService } from './modules/category/category.service.js';
import { ChatController } from './modules/chat/chat.controller.js';
import { ChatRepository } from './modules/chat/chat.repository.js';
import { createChatRouter, createProductChatRouter } from './modules/chat/chat.routes.js';
import { ChatService } from './modules/chat/chat.service.js';
import { LocationController } from './modules/location/location.controller.js';
import { createLocationRouter } from './modules/location/location.routes.js';
import { LocationService } from './modules/location/location.service.js';
import { OrderController } from './modules/order/order.controller.js';
import { OrderRepository } from './modules/order/order.repository.js';
import { createOrderRouter } from './modules/order/order.routes.js';
import { OrderService } from './modules/order/order.service.js';
import { PortalController } from './modules/portal/portal.controller.js';
import { createPortalRouter } from './modules/portal/portal.routes.js';
import { PortalService } from './modules/portal/portal.service.js';
import { ProductController } from './modules/product/product.controller.js';
import { ProductRepository } from './modules/product/product.repository.js';
import { createProductRouter } from './modules/product/product.routes.js';
import { ProductService } from './modules/product/product.service.js';
import { ReviewController } from './modules/review/review.controller.js';
import { ReviewRepository } from './modules/review/review.repository.js';
import { createProductReviewRouter, createReviewRouter } from './modules/review/review.routes.js';
import { ReviewService } from './modules/review/review.service.js';
import { SellerController } from './modules/seller/seller.controller.js';
import { SellerRepository } from './modules/seller/seller.repository.js';
import { createSellerRouter } from './modules/seller/seller.routes.js';
import { SellerService } from './modules/seller/seller.service.js';
import { UserController } from './modules/user/user.controller.js';
import { UserRepository } from './modules/user/user.repository.js';
import { createUserRouter } from './modules/user/user.routes.js';
import { UserService } from './modules/user/user.service.js';
import { WishlistController } from './modules/wishlist/wishlist.controller.js';
import { WishlistRepository } from './modules/wishlist/wishlist.repository.js';
import { createWishlistRouter } from './modules/wishlist/wishlist.routes.js';
import { WishlistService } from './modules/wishlist/wishlist.service.js';

// Repositories (sole owners of Mongoose calls)
const categoryRepository = new CategoryRepository();
const sellerRepository = new SellerRepository();
const productRepository = new ProductRepository();
const userRepository = new UserRepository();
const refreshTokenRepository = new RefreshTokenRepository();
const wishlistRepository = new WishlistRepository();
const cartRepository = new CartRepository();
const orderRepository = new OrderRepository();
const reviewRepository = new ReviewRepository();
const chatRepository = new ChatRepository();

// Services (constructor-injected dependencies; zero req/res)
const categoryService = new CategoryService(categoryRepository, () =>
  productRepository.countByCategorySlug(),
);
const sellerService = new SellerService(sellerRepository);
const userService = new UserService(userRepository);
const authService = new AuthService(userService, refreshTokenRepository);
const productService = new ProductService(
  productRepository,
  categoryRepository,
  categoryService,
  sellerService,
);
const wishlistService = new WishlistService(wishlistRepository, productRepository, sellerService);
const cartService = new CartService(cartRepository, productRepository, sellerService, wishlistService);
const orderService = new OrderService(orderRepository, productRepository, sellerService, cartService);
const reviewService = new ReviewService(reviewRepository, productRepository, orderService, userService);
const chatService = new ChatService(chatRepository, productRepository, userService);
const locationService = new LocationService();
const portalService = new PortalService({
  productService,
  orderService,
  sellerService,
  categoryService,
  chatService,
  userService,
});

// Controllers (HTTP adaptation only)
const authController = new AuthController(authService);
const userController = new UserController(userService);
const locationController = new LocationController(locationService);
const categoryController = new CategoryController(categoryService);
const sellerController = new SellerController(sellerService);
const productController = new ProductController(productService);
const reviewController = new ReviewController(reviewService);
const chatController = new ChatController(chatService);
const wishlistController = new WishlistController(wishlistService, cartService);
const cartController = new CartController(cartService);
const orderController = new OrderController(orderService);
const portalController = new PortalController(portalService);

// Mounted routers
export const routers = {
  auth: createAuthRouter(authController),
  users: createUserRouter(userController),
  location: createLocationRouter(locationController),
  categories: createCategoryRouter(categoryController),
  sellers: createSellerRouter(sellerController),
  products: createProductRouter(productController),
  productReviews: createProductReviewRouter(reviewController),
  reviews: createReviewRouter(reviewController),
  productChat: createProductChatRouter(chatController),
  chat: createChatRouter(chatController),
  wishlist: createWishlistRouter(wishlistController),
  cart: createCartRouter(cartController),
  orders: createOrderRouter(orderController),
  portal: createPortalRouter(portalController),
};
