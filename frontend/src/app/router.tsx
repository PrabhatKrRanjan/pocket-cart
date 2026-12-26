import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { PageLoader } from '@/components/feedback/PageLoader';
import { RouteErrorPage } from '@/components/feedback/RouteErrorPage';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { StoreLayout } from '@/components/layout/StoreLayout';
import { ROUTES } from '@/config/routes';
import { RequireAuth, RequireRole } from './RequireAuth';

const HomePage = lazy(() => import('@/features/catalog/pages/HomePage'));
const CatalogPage = lazy(() => import('@/features/catalog/pages/CatalogPage'));
const ProductDetailPage = lazy(() => import('@/features/catalog/pages/ProductDetailPage'));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const AccountPage = lazy(() => import('@/features/auth/pages/AccountPage'));
const WishlistPage = lazy(() => import('@/features/wishlist/pages/WishlistPage'));
const CartPage = lazy(() => import('@/features/cart/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/features/orders/pages/CheckoutPage'));
const OrdersPage = lazy(() => import('@/features/orders/pages/OrdersPage'));
const OrderTrackingPage = lazy(() => import('@/features/orders/pages/OrderTrackingPage'));
const PortalDashboardPage = lazy(() => import('@/features/portal/pages/PortalDashboardPage'));
const PortalProductsPage = lazy(() => import('@/features/portal/pages/PortalProductsPage'));
const PortalProductFormPage = lazy(() => import('@/features/portal/pages/PortalProductFormPage'));
const PortalOrdersPage = lazy(() => import('@/features/portal/pages/PortalOrdersPage'));
const PortalSellersPage = lazy(() => import('@/features/portal/pages/PortalSellersPage'));
const PortalCategoriesPage = lazy(() => import('@/features/portal/pages/PortalCategoriesPage'));
const PortalImportPage = lazy(() => import('@/features/portal/pages/PortalImportPage'));

const wrap = (node: ReactNode) => <Suspense fallback={<PageLoader />}>{node}</Suspense>;

export const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: ROUTES.home, element: wrap(<HomePage />) },
      { path: ROUTES.products, element: wrap(<CatalogPage />) },
      { path: '/categories/:slug', element: wrap(<CatalogPage />) },
      { path: '/products/:slug', element: wrap(<ProductDetailPage />) },
      { path: ROUTES.login, element: wrap(<LoginPage />) },
      { path: ROUTES.register, element: wrap(<RegisterPage />) },
      {
        element: <RequireAuth />,
        children: [
          { path: ROUTES.account, element: wrap(<AccountPage />) },
          { path: ROUTES.wishlist, element: wrap(<WishlistPage />) },
          { path: ROUTES.cart, element: wrap(<CartPage />) },
          { path: ROUTES.checkout, element: wrap(<CheckoutPage />) },
          { path: ROUTES.orders, element: wrap(<OrdersPage />) },
          { path: '/orders/:orderNumber', element: wrap(<OrderTrackingPage />) },
        ],
      },
    ],
  },
  {
    element: <RequireRole roles={['SELLER', 'ADMIN']} />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: ROUTES.portal,
        element: <PortalLayout />,
        children: [
          { index: true, element: wrap(<PortalDashboardPage />) },
          { path: 'products', element: wrap(<PortalProductsPage />) },
          { path: 'products/new', element: wrap(<PortalProductFormPage />) },
          { path: 'products/:id/edit', element: wrap(<PortalProductFormPage />) },
          { path: 'orders', element: wrap(<PortalOrdersPage />) },
          { path: 'sellers', element: wrap(<PortalSellersPage />) },
          { path: 'categories', element: wrap(<PortalCategoriesPage />) },
          { path: 'import', element: wrap(<PortalImportPage />) },
        ],
      },
    ],
  },
]);
