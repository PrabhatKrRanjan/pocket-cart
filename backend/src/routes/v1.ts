import { Router } from 'express';
import { routers } from '../container.js';

export const v1Router = Router();

v1Router.use('/auth', routers.auth);
v1Router.use('/users', routers.users);
v1Router.use('/location', routers.location);
v1Router.use('/categories', routers.categories);
v1Router.use('/sellers', routers.sellers);
v1Router.use('/products/:productId/reviews', routers.productReviews);
v1Router.use('/products/:productId/chat', routers.productChat);
v1Router.use('/products', routers.products);
v1Router.use('/reviews', routers.reviews);
v1Router.use('/chat', routers.chat);
v1Router.use('/wishlist', routers.wishlist);
v1Router.use('/cart', routers.cart);
v1Router.use('/orders', routers.orders);
v1Router.use('/portal', routers.portal);
