import type { RouteObject } from 'react-router';

import { Outlet } from 'react-router';
import { lazy, Suspense } from 'react';

import { DashboardLayout } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

import { AuthGuard } from 'src/auth/guard';

import { paths } from '../paths';
import { usePathname } from '../hooks';

// ----------------------------------------------------------------------

const HomePage = lazy(() => import('src/pages/home'));
const UsersPage = lazy(() => import('src/pages/users/users'));

// ----------------------------------------------------------------------

const DashboardOutlet = () => {
  const pathname = usePathname();
  return (
    <AuthGuard>
      <DashboardLayout>
        <Suspense key={pathname} fallback={<LoadingScreen />}>
          <Outlet />
        </Suspense>
      </DashboardLayout>
    </AuthGuard>
  );
};

// ----------------------------------------------------------------------

export const dashboardRoutes: RouteObject[] = [
  {
    element: <DashboardOutlet />,
    children: [
      { path: paths.home, element: <HomePage /> },
      { path: paths.users.root, element: <UsersPage /> },
    ],
  },
];
