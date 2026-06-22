import type { RouteObject } from 'react-router';

import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { DashboardLayout } from '@/layouts/dashboard';

import { lazyWithRetry } from '@/utils/lazy-with-retry';

import { SplashScreen } from '@/components/loading-screen';

import { AuthGuard, RoleGuard } from '@/auth/guard';

import { usePathname } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { HomeRedirect } from './home-redirect';

// ----------------------------------------------------------------------

const UsersPage = lazyWithRetry(() => import('@/pages/users'));
const UserPage = lazyWithRetry(() => import('@/pages/user'));
const KYCPage = lazyWithRetry(() => import('@/pages/kyc'));
const NotificationPage = lazyWithRetry(() => import('@/pages/notifications'));
const FeaturesPage = lazyWithRetry(() => import('@/pages/features'));
const BannersPage = lazyWithRetry(() => import('@/pages/banners'));
const BannerPage = lazyWithRetry(() => import('@/pages/banners/banner'));
const FinancialPage = lazyWithRetry(() => import('@/pages/financial'));
const ConfigsPage = lazyWithRetry(() => import('@/pages/configs'));
const CreateMarketPage = lazyWithRetry(() => import('@/pages/configs/markets/create'));
const EditMarketPage = lazyWithRetry(() => import('@/pages/configs/markets/edit'));
const InventoryDashboardPage = lazyWithRetry(() => import('@/pages/inventory'));
const InventoryMovementsPage = lazyWithRetry(() => import('@/pages/inventory/movements'));
const InventoryConfigsPage = lazyWithRetry(() => import('@/pages/inventory/configs'));
const InventoryConfigEditPage = lazyWithRetry(() => import('@/pages/inventory/configs/edit'));
const InventoryAlertsPage = lazyWithRetry(() => import('@/pages/inventory/alerts'));
const InventoryReportsPage = lazyWithRetry(() => import('@/pages/inventory/reports'));
const OtcSettlementsPage = lazyWithRetry(() => import('@/pages/otc/settlements'));

// Content domain pages
const ContentFilesPage = lazyWithRetry(() => import('@/pages/content/content-files'));
const CoinCategoriesPage = lazyWithRetry(() => import('@/pages/content/categories'));
const CreateCoinCategoryPage = lazyWithRetry(() => import('@/pages/content/categories/create'));
const EditCoinCategoryPage = lazyWithRetry(() => import('@/pages/content/categories/edit'));
const CoinArticlesPage = lazyWithRetry(() => import('@/pages/content/articles'));
const CreateCoinArticlePage = lazyWithRetry(() => import('@/pages/content/articles/create'));
const EditCoinArticlePage = lazyWithRetry(() => import('@/pages/content/articles/edit'));
const CoinFaqsPage = lazyWithRetry(() => import('@/pages/content/faqs'));
const CoinDescriptionsPage = lazyWithRetry(() => import('@/pages/content/descriptions'));
const CreateCoinDescriptionPage = lazyWithRetry(
  () => import('@/pages/content/descriptions/create')
);
const EditCoinDescriptionPage = lazyWithRetry(() => import('@/pages/content/descriptions/edit'));
const SiteContentPage = lazyWithRetry(() => import('@/pages/content/site-content'));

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
      // Landing — redirects to the first section the user can reach.
      { path: paths.home, element: <HomeRedirect /> },
      // USER domain — users, kyc, feature flags.
      {
        element: (
          <RoleGuard domain="user">
            <Outlet />
          </RoleGuard>
        ),
        children: [
          { path: paths.users.root, element: <UsersPage /> },
          { path: paths.users.details, element: <UserPage /> },
          { path: paths.kyc.root, element: <KYCPage /> },
          { path: paths.configs.features, element: <FeaturesPage /> },
        ],
      },
      // FIAT domain — deposits/withdrawals + fiat-related configs
      {
        element: (
          <RoleGuard domain="fiat">
            <Outlet />
          </RoleGuard>
        ),
        children: [
          {
            path: paths.financial.root,
            element: <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />,
          },
          {
            path: paths.financial.accountToAccount,
            element: <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />,
          },
          {
            path: paths.financial.cardToCard,
            element: <FinancialPage selectedTab="CARD_TO_CARD" />,
          },
          {
            path: paths.financial.tomanWithdraw,
            element: <FinancialPage selectedTab="RIAL_WITHDRAWAL" />,
          },
          {
            path: paths.financial.cryptoWithdraw,
            element: <FinancialPage selectedTab="CRYPTO_WITHDRAWAL" />,
          },
          { path: paths.configs.kycLimitations, element: <ConfigsPage selectedTab="KYC" /> },
          {
            path: paths.configs.fiatConfig,
            element: <ConfigsPage selectedTab="DEPOSIT_WITHDRAW" />,
          },
          {
            path: paths.configs.platformBankAccounts,
            element: <ConfigsPage selectedTab="PLATFORM_BANK_ACCOUNT" />,
          },
        ],
      },
      // OTC domain — inventory, settlements, market configs
      {
        element: (
          <RoleGuard domain="otc">
            <Outlet />
          </RoleGuard>
        ),
        children: [
          { path: paths.financial.inventory.root, element: <InventoryDashboardPage /> },
          { path: paths.financial.inventory.movements, element: <InventoryMovementsPage /> },
          { path: paths.financial.inventory.configs.root, element: <InventoryConfigsPage /> },
          { path: paths.financial.inventory.configs.edit, element: <InventoryConfigEditPage /> },
          { path: paths.financial.inventory.alerts, element: <InventoryAlertsPage /> },
          { path: paths.financial.inventory.reports, element: <InventoryReportsPage /> },
          { path: paths.financial.otc.settlements, element: <OtcSettlementsPage /> },
          { path: paths.configs.markets.root, element: <ConfigsPage selectedTab="MARKETS" /> },
          { path: paths.configs.markets.create, element: <CreateMarketPage /> },
          { path: paths.configs.markets.edit, element: <EditMarketPage /> },
        ],
      },
      // NOTIFICATION domain
      {
        element: (
          <RoleGuard domain="notification">
            <Outlet />
          </RoleGuard>
        ),
        children: [{ path: paths.configs.notifications, element: <NotificationPage /> }],
      },
      // ADMIN domain — app configs + banners (ui-component-configs)
      {
        element: (
          <RoleGuard domain="admin">
            <Outlet />
          </RoleGuard>
        ),
        children: [
          { path: paths.configs.root, element: <ConfigsPage selectedTab="APP" /> },
          { path: paths.configs.appVersions, element: <ConfigsPage selectedTab="APP" /> },
          { path: paths.banners.root, element: <BannersPage /> },
          { path: paths.banners.details, element: <BannerPage /> },
        ],
      },
      // CONTENT domain
      {
        element: (
          <RoleGuard domain="content">
            <Outlet />
          </RoleGuard>
        ),
        children: [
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
    ],
  },
];
