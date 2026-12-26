import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { ROUTES } from '@/config/routes';
import { MESSAGES } from '@/constants/messages';

export function Footer() {
  return (
    <footer className="mt-14 border-t border-border bg-surface">
      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo />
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

        <div className="mt-10 border-t border-border pt-5 text-center text-xs text-ink-muted">
          PocketCart Marketplace — Demo full-stack commerce build with real-time chat & live order tracking.
        </div>
      </div>
    </footer>
  );
}
