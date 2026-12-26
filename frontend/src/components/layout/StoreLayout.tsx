import { Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { GlobalChatDrawer } from '@/features/chat/GlobalChatDrawer';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { ScrollToTop } from './ScrollToTop';
import { StoreNavbar } from './StoreNavbar';

export function StoreLayout() {
  const location = useLocation();
  const isMobileCategoriesRoot = location.pathname === ROUTES.products && !location.search;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas">
      <ScrollToTop />
      <StoreNavbar />
      <main
        className={
          isMobileCategoriesRoot
            ? 'mx-auto w-full max-w-[1400px] flex-1 px-4 py-5 md:px-6 md:py-6'
            : 'mx-auto w-full max-w-[1400px] flex-1 px-4 py-5 pb-20 sm:px-6 sm:py-6 md:pb-6'
        }
      >
        <Outlet />
      </main>
      <div className={isMobileCategoriesRoot ? 'hidden md:block' : 'pb-16 md:pb-0'}>
        <Footer />
      </div>
      <GlobalChatDrawer />
      <MobileBottomNav />
    </div>
  );
}
