import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Outlet, RouterProvider, createBrowserRouter } from 'react-router';

import App from './app';
import { isSessionExpiredError } from './api/client/axios';
import { routesSection } from './routes/sections';
import { ErrorBoundary } from './routes/components';

// ----------------------------------------------------------------------
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        // The app is already leaving for the SSO — see `SessionExpiredError`.
        if (isSessionExpiredError(error)) return false;

        const status = error?.response?.status;

        // Never retry on these — they won't change on retry
        const noRetryStatuses = new Set([400, 401, 403, 404, 409, 422]);
        if (status && noRetryStatuses.has(status)) return false;

        // For network errors or 5xx, allow up to 2 retries
        return failureCount < 2;
      },
      staleTime: 1000 * 60 * 5,
    },
    mutations: {
      retry: false, // mutations should never retry silently
    },
  },
});

// ----------------------------------------------------------------------

const router = createBrowserRouter([
  {
    Component: () => (
      <App>
        <Outlet />
      </App>
    ),
    errorElement: <ErrorBoundary />,
    children: routesSection,
  },
]);

const root = createRoot(document.getElementById('root')!);

root.render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
);
