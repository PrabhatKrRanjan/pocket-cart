import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { OfflineBanner } from '@/components/feedback/OfflineBanner';
import { TopProgressBar } from '@/components/feedback/TopProgressBar';
import { Toaster } from '@/components/notifications/Toaster';
import { router } from './router';
import { store } from './store';

export function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <TopProgressBar />
        <OfflineBanner />
        <RouterProvider router={router} />
        <Toaster />
      </Provider>
    </ErrorBoundary>
  );
}
