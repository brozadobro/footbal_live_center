import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';

async function enableMocking() {
  if (import.meta.env.PROD) return;
  const { worker } = await import('./lib/msw/browser');
  return worker.start();
}

enableMocking().then(() => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 1000 * 60, refetchOnWindowFocus: false } },
  });

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>
  );
});