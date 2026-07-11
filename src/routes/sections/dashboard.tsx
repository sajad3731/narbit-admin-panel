import type { Permission } from '@/auth/permissions.generated';
import type { RouteObject } from 'react-router';

import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { DashboardLayout } from '@/layouts/dashboard';

import { lazyWithRetry } from '@/utils/lazy-with-retry';

import { SplashScreen } from '@/components/loading-screen';

import { AuthGuard, PermGuard } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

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
// Route-level guard helper. Each route checks the SPECIFIC endpoint permission
// it depends on (the read endpoint its primary data hook calls, or the write
// endpoint a create/edit page submits to), so direct-URL access matches button
// visibility and a write-only role can't open a read page.

const guard = (perm: Permission, element: React.ReactNode) => (
  <PermGuard perm={perm}>{element}</PermGuard>
);

export const dashboardRoutes: RouteObject[] = [
  {
    element: <DashboardOutlet />,
    children: [
      // Landing — redirects to the first section the user can reach.
      { path: paths.home, element: <HomeRedirect /> },

      // USER domain — users, kyc, feature flags.
      {
        path: paths.users.root,
        element: guard(PERM.searchUsersApiV1AdminUsersGet, <UsersPage />),
      },
      {
        path: paths.users.details,
        element: guard(PERM.getUserApiV1AdminUsersUserUuidGet, <UserPage />),
      },
      {
        path: paths.kyc.root,
        element: guard(PERM.searchKycRequestsApiV1AdminKycRequestsGet, <KYCPage />),
      },
      {
        path: paths.configs.features,
        element: guard(PERM.searchFeaturesApiV1AdminFeaturesGet, <FeaturesPage />),
      },

      // FIAT domain — deposits/withdrawals + fiat-related configs
      {
        path: paths.financial.root,
        element: guard(
          PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
          <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />
        ),
      },
      {
        path: paths.financial.accountToAccount,
        element: guard(
          PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
          <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />
        ),
      },
      {
        path: paths.financial.cardToCard,
        element: guard(
          PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
          <FinancialPage selectedTab="CARD_TO_CARD" />
        ),
      },
      {
        path: paths.financial.tomanWithdraw,
        element: guard(
          PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
          <FinancialPage selectedTab="RIAL_WITHDRAWAL" />
        ),
      },
      {
        path: paths.financial.cryptoWithdraw,
        element: guard(
          PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
          <FinancialPage selectedTab="CRYPTO_WITHDRAWAL" />
        ),
      },
      {
        path: paths.configs.kycLimitations,
        element: guard(
          PERM.searchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet,
          <ConfigsPage selectedTab="KYC" />
        ),
      },
      {
        path: paths.configs.fiatConfig,
        element: guard(
          PERM.searchFiatConfigsApiV1AdminFiatConfigsGet,
          <ConfigsPage selectedTab="DEPOSIT_WITHDRAW" />
        ),
      },
      {
        path: paths.configs.platformBankAccounts,
        element: guard(
          PERM.searchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet,
          <ConfigsPage selectedTab="PLATFORM_BANK_ACCOUNT" />
        ),
      },

      // OTC domain — inventory, settlements, market configs
      {
        path: paths.financial.inventory.root,
        element: guard(
          PERM.getInventoryDashboardApiV1AdminOtcInventoryDashboardGet,
          <InventoryDashboardPage />
        ),
      },
      {
        path: paths.financial.inventory.movements,
        element: guard(
          PERM.searchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGet,
          <InventoryMovementsPage />
        ),
      },
      {
        path: paths.financial.inventory.configs.root,
        element: guard(
          PERM.searchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGet,
          <InventoryConfigsPage />
        ),
      },
      {
        path: paths.financial.inventory.configs.edit,
        element: guard(
          PERM.updateOtcProviderInventoryConfigApiV1AdminOtcProviderInventoryConfigsOtcProviderInventoryConfigUuidPut,
          <InventoryConfigEditPage />
        ),
      },
      {
        path: paths.financial.inventory.alerts,
        element: guard(
          PERM.getInventoryAlertsApiV1AdminOtcInventoryAlertsGet,
          <InventoryAlertsPage />
        ),
      },
      {
        path: paths.financial.inventory.reports,
        element: guard(
          PERM.getInventoryPnlReportApiV1AdminOtcInventoryPnlReportGet,
          <InventoryReportsPage />
        ),
      },
      {
        path: paths.financial.otc.settlements,
        element: guard(PERM.searchOtcTradesApiV1AdminOtcTradesGet, <OtcSettlementsPage />),
      },
      {
        path: paths.configs.markets.root,
        element: guard(
          PERM.searchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet,
          <ConfigsPage selectedTab="MARKETS" />
        ),
      },
      {
        path: paths.configs.markets.create,
        element: guard(
          PERM.createOtcMarketConfigApiV1AdminOtcMarketConfigsPost,
          <CreateMarketPage />
        ),
      },
      {
        path: paths.configs.markets.edit,
        element: guard(
          PERM.updateOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidPatch,
          <EditMarketPage />
        ),
      },

      // NOTIFICATION domain
      {
        path: paths.configs.notifications,
        element: guard(
          PERM.searchNotificationConfigsApiV1AdminNotificationConfigsGet,
          <NotificationPage />
        ),
      },

      // ADMIN domain — app configs + banners (ui-component-configs)
      {
        path: paths.configs.root,
        element: guard(
          PERM.searchAppConfigsApiV1AdminAppConfigsGet,
          <ConfigsPage selectedTab="APP" />
        ),
      },
      {
        path: paths.configs.appVersions,
        element: guard(
          PERM.searchAppConfigsApiV1AdminAppConfigsGet,
          <ConfigsPage selectedTab="APP" />
        ),
      },
      {
        path: paths.banners.root,
        element: guard(
          PERM.searchUiComponentConfigsApiV1AdminUiComponentConfigsGet,
          <BannersPage />
        ),
      },
      {
        path: paths.banners.details,
        element: guard(
          PERM.getUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidGet,
          <BannerPage />
        ),
      },

      // CONTENT domain
      {
        path: paths.content.files.root,
        element: guard(PERM.searchContentFilesApiV1AdminContentFilesGet, <ContentFilesPage />),
      },
      {
        path: paths.content.categories.root,
        element: guard(
          PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet,
          <CoinCategoriesPage />
        ),
      },
      {
        path: paths.content.categories.create,
        element: guard(
          PERM.createCoinCategoryApiV1AdminContentCategoriesPost,
          <CreateCoinCategoryPage />
        ),
      },
      {
        path: paths.content.categories.edit,
        element: guard(
          PERM.updateCoinCategoryApiV1AdminContentCategoriesCategoryUuidPatch,
          <EditCoinCategoryPage />
        ),
      },
      {
        path: paths.content.articles.root,
        element: guard(PERM.searchCoinArticlesApiV1AdminContentArticlesGet, <CoinArticlesPage />),
      },
      {
        path: paths.content.articles.create,
        element: guard(
          PERM.createCoinArticleApiV1AdminContentArticlesPost,
          <CreateCoinArticlePage />
        ),
      },
      {
        path: paths.content.articles.edit,
        element: guard(
          PERM.updateCoinArticleApiV1AdminContentArticlesArticleUuidPatch,
          <EditCoinArticlePage />
        ),
      },
      {
        path: paths.content.faqs.root,
        element: guard(PERM.searchCoinFaqsApiV1AdminContentFaqsGet, <CoinFaqsPage />),
      },
      {
        path: paths.content.descriptions.root,
        element: guard(
          PERM.searchCoinDescriptionsApiV1AdminContentDescriptionsGet,
          <CoinDescriptionsPage />
        ),
      },
      {
        path: paths.content.descriptions.create,
        element: guard(
          PERM.createCoinDescriptionApiV1AdminContentDescriptionsPost,
          <CreateCoinDescriptionPage />
        ),
      },
      {
        path: paths.content.descriptions.edit,
        element: guard(
          PERM.updateCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidPatch,
          <EditCoinDescriptionPage />
        ),
      },
      {
        path: paths.content.site.root,
        element: guard(PERM.searchSiteContentsApiV1AdminContentSiteGet, <SiteContentPage />),
      },
    ],
  },
];
