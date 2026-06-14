import type { RouteObject } from 'react-router';

import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { DashboardLayout } from 'src/layouts/dashboard';

import { lazyWithRetry } from 'src/utils/lazy-with-retry';

import { SplashScreen } from 'src/components/loading-screen';

import { AuthGuard } from 'src/auth/guard';

import { usePathname } from '../hooks';
import { paths } from '../paths';

// ----------------------------------------------------------------------

const UsersPage = lazyWithRetry(() => import('src/pages/users'));
const UserPage = lazyWithRetry(() => import('src/pages/user'));
const KYCPage = lazyWithRetry(() => import('src/pages/kyc'));
const NotificationPage = lazyWithRetry(() => import('src/pages/notifications'));
const FeaturesPage = lazyWithRetry(() => import('src/pages/features'));
const BannersPage = lazyWithRetry(() => import('src/pages/banners'));
const BannerPage = lazyWithRetry(() => import('src/pages/banners/banner'));
const FinancialPage = lazyWithRetry(() => import('src/pages/financial'));
const ConfigsPage = lazyWithRetry(() => import('src/pages/configs'));
const CreateMarketPage = lazyWithRetry(() => import('src/pages/configs/markets/create'));
const EditMarketPage = lazyWithRetry(() => import('src/pages/configs/markets/edit'));
const InventoryDashboardPage = lazyWithRetry(() => import('src/pages/inventory'));
const InventoryMovementsPage = lazyWithRetry(() => import('src/pages/inventory/movements'));
const InventoryConfigsPage = lazyWithRetry(() => import('src/pages/inventory/configs'));
const InventoryConfigEditPage = lazyWithRetry(() => import('src/pages/inventory/configs/edit'));
const InventoryAlertsPage = lazyWithRetry(() => import('src/pages/inventory/alerts'));
const InventoryReportsPage = lazyWithRetry(() => import('src/pages/inventory/reports'));
const OtcSettlementsPage = lazyWithRetry(() => import('src/pages/otc/settlements'));

// Content domain pages
const ContentFilesPage = lazyWithRetry(() => import('src/pages/content/content-files'));
const CoinCategoriesPage = lazyWithRetry(() => import('src/pages/content/categories'));
const CreateCoinCategoryPage = lazyWithRetry(() => import('src/pages/content/categories/create'));
const EditCoinCategoryPage = lazyWithRetry(() => import('src/pages/content/categories/edit'));
const CoinArticlesPage = lazyWithRetry(() => import('src/pages/content/articles'));
const CreateCoinArticlePage = lazyWithRetry(() => import('src/pages/content/articles/create'));
const EditCoinArticlePage = lazyWithRetry(() => import('src/pages/content/articles/edit'));
const CoinFaqsPage = lazyWithRetry(() => import('src/pages/content/faqs'));
const CoinDescriptionsPage = lazyWithRetry(() => import('src/pages/content/descriptions'));
const CreateCoinDescriptionPage = lazyWithRetry(
  () => import('src/pages/content/descriptions/create')
);
const EditCoinDescriptionPage = lazyWithRetry(() => import('src/pages/content/descriptions/edit'));
const SiteContentPage = lazyWithRetry(() => import('src/pages/content/site-content'));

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
      // USERS
      { path: paths.home, element: <UsersPage /> },
      { path: paths.users.root, element: <UsersPage /> },
      { path: paths.users.details, element: <UserPage /> },
      // KYC
      { path: paths.kyc.root, element: <KYCPage /> },
      // FINANCIAL_MANAGEMENT
      { path: paths.financial.root, element: <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" /> },
      {
        path: paths.financial.accountToAccount,
        element: <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />,
      },
      { path: paths.financial.cardToCard, element: <FinancialPage selectedTab="CARD_TO_CARD" /> },
      {
        path: paths.financial.tomanWithdraw,
        element: <FinancialPage selectedTab="RIAL_WITHDRAWAL" />,
      },
      {
        path: paths.financial.cryptoWithdraw,
        element: <FinancialPage selectedTab="CRYPTO_WITHDRAWAL" />,
      },
      { path: paths.financial.inventory.root, element: <InventoryDashboardPage /> },
      { path: paths.financial.inventory.movements, element: <InventoryMovementsPage /> },
      { path: paths.financial.inventory.configs.root, element: <InventoryConfigsPage /> },
      { path: paths.financial.inventory.configs.edit, element: <InventoryConfigEditPage /> },
      { path: paths.financial.inventory.alerts, element: <InventoryAlertsPage /> },
      { path: paths.financial.inventory.reports, element: <InventoryReportsPage /> },
      { path: paths.financial.otc.settlements, element: <OtcSettlementsPage /> },
      // CONFIGS
      { path: paths.configs.root, element: <ConfigsPage selectedTab="APP" /> },
      { path: paths.configs.notifications, element: <NotificationPage /> },
      { path: paths.configs.features, element: <FeaturesPage /> },
      { path: paths.configs.markets.root, element: <ConfigsPage selectedTab="MARKETS" /> },
      { path: paths.configs.markets.create, element: <CreateMarketPage /> },
      { path: paths.configs.markets.edit, element: <EditMarketPage /> },
      { path: paths.configs.appVersions, element: <ConfigsPage selectedTab="APP" /> },
      { path: paths.configs.kycLimitations, element: <ConfigsPage selectedTab="KYC" /> },
      { path: paths.configs.fiatConfig, element: <ConfigsPage selectedTab="DEPOSIT_WITHDRAW" /> },
      {
        path: paths.configs.platformBankAccounts,
        element: <ConfigsPage selectedTab="PLATFORM_BANK_ACCOUNT" />,
      },
      // BANNERS
      { path: paths.banners.root, element: <BannersPage /> },
      { path: paths.banners.details, element: <BannerPage /> },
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
    ],
  },
];
