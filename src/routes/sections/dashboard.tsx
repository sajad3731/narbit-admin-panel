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

// Content domain pages
const ContentFilesPage = lazy(() => import('src/pages/content/content-files'));
const CoinCategoriesPage = lazy(() => import('src/pages/content/categories'));
const CreateCoinCategoryPage = lazy(() => import('src/pages/content/categories/create'));
const EditCoinCategoryPage = lazy(() => import('src/pages/content/categories/edit'));
const CoinArticlesPage = lazy(() => import('src/pages/content/articles'));
const CreateCoinArticlePage = lazy(() => import('src/pages/content/articles/create'));
const EditCoinArticlePage = lazy(() => import('src/pages/content/articles/edit'));
const CoinFaqsPage = lazy(() => import('src/pages/content/faqs'));
const CoinDescriptionsPage = lazy(() => import('src/pages/content/descriptions'));
const CreateCoinDescriptionPage = lazy(() => import('src/pages/content/descriptions/create'));
const EditCoinDescriptionPage = lazy(() => import('src/pages/content/descriptions/edit'));
const SiteContentPage = lazy(() => import('src/pages/content/site-content'));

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
      // Content
      { path: paths.content.files.root, element: <ContentFilesPage /> },
      { path: paths.content.categories.root, element: <CoinCategoriesPage /> },
      { path: paths.content.categories.create, element: <CreateCoinCategoryPage /> },
      { path: paths.content.categories.edit, element: <EditCoinCategoryPage /> },
      { path: paths.content.articles.root, element: <CoinArticlesPage /> },
      { path: paths.content.articles.create, element: <CreateCoinArticlePage /> },
      { path: paths.content.articles.edit, element: <EditCoinArticlePage /> },
      { path: paths.content.faqs.root, element: <CoinFaqsPage /> },
      { path: paths.content.descriptions.root, element: <CoinDescriptionsPage /> },
      { path: paths.content.descriptions.create, element: <CreateCoinDescriptionPage /> },
      { path: paths.content.descriptions.edit, element: <EditCoinDescriptionPage /> },
      { path: paths.content.site.root, element: <SiteContentPage /> },
      // Inventory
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
