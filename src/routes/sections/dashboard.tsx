import type { RouteObject } from 'react-router';

import { Outlet } from 'react-router';
import { lazy, Suspense } from 'react';

import { DashboardLayout } from 'src/layouts/dashboard';

import { SplashScreen } from 'src/components/loading-screen';

import { AuthGuard } from 'src/auth/guard';

import { paths } from '../paths';
import { usePathname } from '../hooks';

// ----------------------------------------------------------------------

const HomePage = lazy(() => import('src/pages/home'));
const UsersPage = lazy(() => import('src/pages/users'));
const UserPage = lazy(() => import('src/pages/user'));
const KYCPage = lazy(() => import('src/pages/kyc'));
const NotificationPage = lazy(() => import('src/pages/notifications'));
const FeaturesPage = lazy(() => import('src/pages/features'));
const BannersPage = lazy(() => import('src/pages/banners'));
const BannerPage = lazy(() => import('src/pages/banners/banner'));
const ConfigsPage = lazy(() => import('src/pages/configs'));
const ConfigPage = lazy(() => import('src/pages/configs/config'));
const FinancialPage = lazy(() => import('src/pages/financial'));

// ----------------------------------------------------------------------

const DashboardOutlet = () => {
  const pathname = usePathname();
  return (
    <AuthGuard>
      <DashboardLayout>
        <Suspense key={pathname} fallback={<SplashScreen />}>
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
      { path: paths.users.details, element: <UserPage /> },
      { path: paths.kyc.root, element: <KYCPage /> },
      { path: paths.notifications.root, element: <NotificationPage /> },
      { path: paths.features.root, element: <FeaturesPage /> },
      { path: paths.banners.root, element: <BannersPage /> },
      { path: paths.banners.details, element: <BannerPage /> },
      { path: paths.configs.root, element: <ConfigsPage /> },
      { path: paths.configs.details, element: <ConfigPage /> },
      { path: paths.financial.root, element: <FinancialPage /> },
    ],
  },
];
