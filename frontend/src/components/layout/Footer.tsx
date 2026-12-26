import { Link } from 'react-router-dom';
import { ShoppingBagIcon } from '@phosphor-icons/react';
import { ROUTES } from '@/config/routes';
import { MESSAGES } from '@/constants/messages';

export function Footer() {
  return (
    <footer className="mt-16 px-3 pb-6 sm:px-6">
      <div className="ceramic-tray mx-auto max-w-[1400px]">
        <div className="ceramic-core overflow-hidden">
          <div className="grid grid-cols-1 gap-8 px-6 py-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-[0_6px_16px_-6px_rgba(0,102,255,0.5)]">
                  <ShoppingBagIcon className="h-5 w-5" weight="fill" />
                </span>
                <span className="font-display text-lg font-extrabold tracking-tight text-ink">
                  Pocket<span className="text-brand-600">Cart</span>
                </span>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-ink-secondary">{MESSAGES.tagline}</p>
            </div>

            <div className="space-y-2.5 text-sm">
              <h3 className="text-sm font-bold text-ink">Shop</h3>
              <ul className="space-y-1.5 text-ink-secondary">
                <li><Link to={ROUTES.products} className="transition-colors hover:text-brand-600">All Products</Link></li>
                <li><Link to={ROUTES.category('mens-shirts')} className="transition-colors hover:text-brand-600">Menswear</Link></li>
                <li><Link to={ROUTES.category('mens-shoes')} className="transition-colors hover:text-brand-600">Footwear</Link></li>
                <li><Link to={ROUTES.category('smartphones')} className="transition-colors hover:text-brand-600">Smartphones</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5 text-sm">
              <h3 className="text-sm font-bold text-ink">Account</h3>
              <ul className="space-y-1.5 text-ink-secondary">
                <li><Link to={ROUTES.wishlist} className="transition-colors hover:text-brand-600">Wishlist</Link></li>
                <li><Link to={ROUTES.cart} className="transition-colors hover:text-brand-600">Shopping Cart</Link></li>
                <li><Link to={ROUTES.orders} className="transition-colors hover:text-brand-600">Orders & Tracking</Link></li>
                <li><Link to={ROUTES.account} className="transition-colors hover:text-brand-600">Profile & Addresses</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5 text-sm">
              <h3 className="text-sm font-bold text-ink">Merchants & Admin</h3>
              <ul className="space-y-1.5 text-ink-secondary">
                <li><Link to={ROUTES.portal} className="transition-colors hover:text-brand-600">Seller Portal Dashboard</Link></li>
                <li><Link to={ROUTES.portalProductNew} className="transition-colors hover:text-brand-600">Add a Product</Link></li>
                <li><Link to={ROUTES.portalImport} className="transition-colors hover:text-brand-600">Dummy API Importer</Link></li>
                <li><Link to={ROUTES.portalOrders} className="transition-colors hover:text-brand-600">Order Tracking Console</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border bg-canvas/55 px-6 py-4 text-center text-xs text-ink-muted">
            PocketCart Marketplace — Demo full-stack commerce build with real-time chat & live order tracking.
          </div>
        </div>
      </div>
    </footer>
  );
}
