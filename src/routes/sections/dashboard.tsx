import type { RouteObject } from 'react-router';

import { Outlet } from 'react-router';
import { lazy, Suspense } from 'react';

import { DashboardLayout } from 'src/layouts/dashboard';

import { SplashScreen } from 'src/components/loading-screen';

import { AuthGuard } from 'src/auth/guard';

import { paths } from '../paths';
import { usePathname } from '../hooks';

// ----------------------------------------------------------------------

const UsersPage = lazy(() => import('src/pages/users'));
const UserPage = lazy(() => import('src/pages/user'));
const KYCPage = lazy(() => import('src/pages/kyc'));
const NotificationPage = lazy(() => import('src/pages/notifications'));
const FeaturesPage = lazy(() => import('src/pages/features'));
const BannersPage = lazy(() => import('src/pages/banners'));
const BannerPage = lazy(() => import('src/pages/banners/banner'));
const FinancialPage = lazy(() => import('src/pages/financial'));
const ConfigsPage = lazy(() => import('src/pages/configs'));
const CreateMarketPage = lazy(() => import('src/pages/configs/markets/create'));
const EditMarketPage = lazy(() => import('src/pages/configs/markets/edit'));
const InventoryDashboardPage = lazy(() => import('src/pages/inventory'));
const InventoryMovementsPage = lazy(() => import('src/pages/inventory/movements'));
const InventoryConfigsPage = lazy(() => import('src/pages/inventory/configs'));
const InventoryConfigEditPage = lazy(() => import('src/pages/inventory/configs/edit'));
const InventoryAlertsPage = lazy(() => import('src/pages/inventory/alerts'));
const InventoryReportsPage = lazy(() => import('src/pages/inventory/reports'));
const OtcSettlementsPage = lazy(() => import('src/pages/otc/settlements'));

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
      { path: paths.home, element: <UsersPage /> },
      { path: paths.users.root, element: <UsersPage /> },
      { path: paths.users.details, element: <UserPage /> },
      { path: paths.kyc.root, element: <KYCPage /> },
      { path: paths.notifications.root, element: <NotificationPage /> },
      { path: paths.features.root, element: <FeaturesPage /> },
      { path: paths.banners.root, element: <BannersPage /> },
      { path: paths.banners.details, element: <BannerPage /> },
      { path: paths.financial.root, element: <FinancialPage /> },
      { path: paths.configs.root, element: <ConfigsPage /> },
      { path: paths.configs.markets.root, element: <CreateMarketPage /> },
      { path: paths.configs.markets.edit, element: <EditMarketPage /> },
      { path: paths.inventory.root, element: <InventoryDashboardPage /> },
      { path: paths.inventory.movements, element: <InventoryMovementsPage /> },
      { path: paths.inventory.configs.root, element: <InventoryConfigsPage /> },
      { path: paths.inventory.configs.edit, element: <InventoryConfigEditPage /> },
      { path: paths.inventory.alerts, element: <InventoryAlertsPage /> },
      { path: paths.inventory.reports, element: <InventoryReportsPage /> },
      { path: paths.otc.settlements, element: <OtcSettlementsPage /> },
    ],
  },
];
