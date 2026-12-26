import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase, pingDatabase } from '../src/config/database.js';
import { CategoryModel } from '../src/modules/category/category.model.js';
import { ProductModel } from '../src/modules/product/product.model.js';
import { SellerModel } from '../src/modules/seller/seller.model.js';
import { UserModel } from '../src/modules/user/user.model.js';

const app = createApp();
let mongoAvailable = false;

beforeAll(async () => {
  try {
    await connectDatabase();
    mongoAvailable = await pingDatabase();
    if (mongoAvailable) {
      await Promise.all([
        UserModel.deleteMany({ email: /@integration\.test$/ }),
        CategoryModel.deleteMany({ slug: 'test-audio' }),
        SellerModel.deleteMany({ slug: 'test-seller' }),
        ProductModel.deleteMany({ sku: 'TST-INT-001' }),
      ]);
    }
  } catch {
    mongoAvailable = false;
  }
});

afterAll(async () => {
  if (mongoAvailable) {
    await Promise.all([
      UserModel.deleteMany({ email: /@integration\.test$/ }),
      CategoryModel.deleteMany({ slug: 'test-audio' }),
      SellerModel.deleteMany({ slug: 'test-seller' }),
      ProductModel.deleteMany({ sku: 'TST-INT-001' }),
    ]);
    await disconnectDatabase();
  }
});

describe('API integration', () => {
  it('returns live health probe', async () => {
    const res = await request(app).get('/health/live');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('rejects unauthenticated cart access with 401', async () => {
    const res = await request(app).get('/api/v1/cart');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('runs auth -> catalog -> wishlist -> cart -> checkout -> tracking flow', async () => {
    if (!mongoAvailable) return;

    const category = await CategoryModel.create({
      name: 'Test Audio',
      slug: 'test-audio',
      description: 'Test category',
      imageUrl: 'https://picsum.photos/seed/test-cat/600/600',
      bannerTag: 'Test',
      displayOrder: 99,
      isFeatured: false,
    });
    const seller = await SellerModel.create({
      name: 'Test Seller',
      slug: 'test-seller',
      rating: 4.9,
      verified: true,
    });
    const product = await ProductModel.create({
      title: 'Integration Headphones',
      slug: 'integration-headphones-test',
      sku: 'TST-INT-001',
      brand: 'TestBrand',
      categoryId: category._id,
      categorySlug: category.slug,
      categoryName: category.name,
      summary: 'Integration test audio headphones.',
      description: 'Longer description for integration test product verification.',
      images: ['https://picsum.photos/seed/test-hp/800/800'],
      thumbnail: 'https://picsum.photos/seed/test-hp/800/800',
      basePriceCents: 9900,
      mrpCents: 12900,
      discountPercent: 23,
      totalStock: 10,
      sellerOffers: [
        {
          sellerId: seller._id,
          priceCents: 9900,
          mrpCents: 12900,
          stock: 10,
          deliveryDays: 2,
          shippingLabel: 'Free Express',
          codAvailable: true,
          warranty: '1 year',
          returnPolicy: '7 days',
          active: true,
        },
      ],
    });

    const regRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Test Shopper',
      email: 'shopper@integration.test',
      password: 'Password123!',
    });
    expect(regRes.status).toBe(201);
    const token = regRes.body.data.accessToken as string;

    const addCart = await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${token}`)
      .send({ productId: String(product._id), sellerId: String(seller._id), quantity: 1 });
    expect(addCart.status).toBe(201);
    expect(addCart.body.data.items).toHaveLength(1);

    const moveRes = await request(app)
      .post(`/api/v1/cart/items/${String(product._id)}/move-to-wishlist`)
      .set('Authorization', `Bearer ${token}`)
      .send({ sellerId: String(seller._id) });
    expect(moveRes.status).toBe(200);
    expect(moveRes.body.data.cart.items).toHaveLength(0);
    expect(moveRes.body.data.wishlist.items).toHaveLength(1);

    const buyNowRes = await request(app)
      .post('/api/v1/orders/checkout')
      .set('Authorization', `Bearer ${token}`)
      .send({
        paymentMethod: 'UPI',
        shippingAddress: {
          label: 'Home',
          fullName: 'Test Shopper',
          phone: '+91 90000 00000',
          line1: '100 Test Avenue',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'India',
        },
        buyNowItem: {
          productId: String(product._id),
          sellerId: String(seller._id),
          quantity: 1,
        },
      });
    expect(buyNowRes.status).toBe(201);
    const orderNumber = buyNowRes.body.data.orderNumber as string;
    expect(orderNumber).toMatch(/^PKT-/);

    const trackRes = await request(app)
      .get(`/api/v1/orders/${orderNumber}`)
      .set('Authorization', `Bearer ${token}`);
    expect(trackRes.status).toBe(200);
    expect(trackRes.body.data.trackingEvents).toHaveLength(1);
    expect(trackRes.body.data.status).toBe('PLACED');

    const portalDenied = await request(app)
      .get('/api/v1/portal/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(portalDenied.status).toBe(403);
  });
});
