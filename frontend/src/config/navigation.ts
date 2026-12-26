import {
  CloudArrowDownIcon,
  FoldersIcon,
  PackageIcon,
  SquaresFourIcon,
  StorefrontIcon,
  TagIcon,
} from '@phosphor-icons/react';
import { ROUTES } from './routes';

export const STORE_QUICK_LINKS = [
  { label: 'Electronics', slug: 'smartphones' },
  { label: 'Fashion', slug: 'mens-shirts' },
  { label: 'Footwear', slug: 'mens-shoes' },
] as const;

export const PORTAL_NAV_ITEMS = [
  { to: ROUTES.portal, label: 'Dashboard', icon: SquaresFourIcon, end: true },
  { to: ROUTES.portalProducts, label: 'Products', icon: TagIcon, end: false },
  { to: ROUTES.portalOrders, label: 'Orders & Tracking', icon: PackageIcon, end: false },
  { to: ROUTES.portalSellers, label: 'Sellers', icon: StorefrontIcon, end: false },
  { to: ROUTES.portalCategories, label: 'Categories', icon: FoldersIcon, end: false },
  { to: ROUTES.portalImport, label: 'Dummy API Import', icon: CloudArrowDownIcon, end: false },
] as const;
