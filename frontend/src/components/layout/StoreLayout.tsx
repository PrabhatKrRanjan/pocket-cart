import { Outlet } from 'react-router-dom';
import { GlobalChatDrawer } from '@/features/chat/GlobalChatDrawer';
import { Footer } from './Footer';
import { ScrollToTop } from './ScrollToTop';
import { StoreNavbar } from './StoreNavbar';

export function StoreLayout() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-canvas">
      <ScrollToTop />
      <StoreNavbar />
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
      <Footer />
      <GlobalChatDrawer />
    </div>
  );
}
