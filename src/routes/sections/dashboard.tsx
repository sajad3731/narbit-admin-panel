import type { Permission } from '@/auth/permissions.generated';
import type { RouteObject } from 'react-router';

import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { DashboardLayout } from '@/layouts/dashboard';

import { lazyWithRetry } from '@/utils/ui';

import { SplashScreen } from '@/components/loading-screen';

import { AuthGuard, PermGuard } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { usePathname } from '@/routes/hooks';
import { paths } from '@/routes/paths';

// ----------------------------------------------------------------------

const HomePage = lazyWithRetry(() => import('@/pages/home'));
const UsersPage = lazyWithRetry(() => import('@/pages/users'));
const UserPage = lazyWithRetry(() => import('@/pages/user'));
const KYCPage = lazyWithRetry(() => import('@/pages/verification/kyc'));
const KYBPage = lazyWithRetry(() => import('@/pages/verification/kyb'));
const NotificationPage = lazyWithRetry(() => import('@/pages/notifications'));
const FeaturesPage = lazyWithRetry(() => import('@/pages/features'));
const BannersPage = lazyWithRetry(() => import('@/pages/banners'));
const BannerPage = lazyWithRetry(() => import('@/pages/banners/banner'));
const AnnouncementsPage = lazyWithRetry(() => import('@/pages/announcements'));
const CreateAnnouncementPage = lazyWithRetry(() => import('@/pages/announcements/create'));
const EditAnnouncementPage = lazyWithRetry(() => import('@/pages/announcements/edit'));
const FinancialPage = lazyWithRetry(() => import('@/pages/financial'));
const CryptoDepositWithdraw = lazyWithRetry(
  () => import('@/pages/financial/crypto-deposit-withdraw')
);
const ConfigsPage = lazyWithRetry(() => import('@/pages/configs'));
const CreateMarketPage = lazyWithRetry(() => import('@/pages/configs/markets/create'));
const EditMarketPage = lazyWithRetry(() => import('@/pages/configs/markets/edit'));
const InventoryDashboardPage = lazyWithRetry(() => import('@/pages/financial/inventory'));
const InventoryTransactionsPage = lazyWithRetry(
  () => import('@/pages/financial/inventory/transactions')
);
const InventoryPnlHistoryPage = lazyWithRetry(
  () => import('@/pages/financial/inventory/pnl-history')
);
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
const ManualTradePage = lazyWithRetry(() => import('@/pages/financial/manual-trade'));
const GiftCodesPage = lazyWithRetry(() => import('@/pages/marketing/gift-codes'));
const ManualTransfersPage = lazyWithRetry(() => import('@/pages/marketing/manual-transfers'));
const CampaignsPage = lazyWithRetry(() => import('@/pages/marketing/campaigns'));

// Gift cards
const GiftCardPlatformsPage = lazyWithRetry(() => import('@/pages/gift-cards/platforms'));
const GiftCardRegionsPage = lazyWithRetry(() => import('@/pages/gift-cards/platforms/regions'));
const GiftCardAmountsPage = lazyWithRetry(() => import('@/pages/gift-cards/platforms/amounts'));
const GiftCardQueuePage = lazyWithRetry(() => import('@/pages/gift-cards/queue'));
const GiftCardOrderPage = lazyWithRetry(() => import('@/pages/gift-cards/orders'));
const GiftCardReportsPage = lazyWithRetry(() => import('@/pages/gift-cards/reports'));
const GiftCardDiscountCodesPage = lazyWithRetry(() => import('@/pages/gift-cards/discount-codes'));
const GiftCardDiscountCodeCreatePage = lazyWithRetry(
  () => import('@/pages/gift-cards/discount-codes/create')
);
const GiftCardDiscountCodeEditPage = lazyWithRetry(
  () => import('@/pages/gift-cards/discount-codes/edit')
);
const GiftCardDiscountCodeDetailPage = lazyWithRetry(
  () => import('@/pages/gift-cards/discount-codes/detail')
);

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
      // Landing — the app search, open to every signed-in admin. Intentionally
      // unguarded: the index it renders is already narrowed to the destinations
      // the current roles can open.
      { path: paths.home, element: <HomePage /> },

      // USER domain — users, kyc, feature flags.
      {
        path: paths.users.root,
        element: guard(PERM.userSearchUsers, <UsersPage />),
      },
      {
        path: paths.users.details,
        element: guard(PERM.userGetUser, <UserPage />),
      },
      {
        path: paths.verification.kyc,
        element: guard(PERM.userSearchKycRequests, <KYCPage />),
      },
      {
        path: paths.verification.kyb,
        element: guard(PERM.userSearchLegalIdentityRequests, <KYBPage />),
      },
      {
        path: paths.configs.features,
        element: guard(PERM.userSearchFeatures, <FeaturesPage />),
      },

      // FIAT domain — deposits/withdrawals + fiat-related configs
      {
        path: paths.financial.root,
        element: guard(
          PERM.fiatSearchFiatDeposits,
          <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />
        ),
      },
      {
        path: paths.financial.accountToAccount,
        element: guard(
          PERM.fiatSearchFiatDeposits,
          <FinancialPage selectedTab="ACCOUNT_TO_ACCOUNT" />
        ),
      },
      {
        path: paths.financial.cardToCard,
        element: guard(PERM.fiatSearchFiatDeposits, <FinancialPage selectedTab="CARD_TO_CARD" />),
      },
      {
        path: paths.financial.tomanWithdraw,
        element: guard(
          PERM.fiatSearchFiatWithdrawals,
          <FinancialPage selectedTab="RIAL_WITHDRAWAL" />
        ),
      },
      {
        path: paths.financial.unassignedPayments,
        element: guard(
          PERM.fiatSearchIdentifiedDeposits,
          <FinancialPage selectedTab="UNASSIGNED_PAYMENTS" />
        ),
      },
      {
        path: paths.financial.cryptoDepositWithdraw,
        element: guard(PERM.cryptoSearchWithdraws, <CryptoDepositWithdraw />),
      },
      {
        path: paths.financial.manualTrade,
        element: guard(PERM.reportSearchManualTrades, <ManualTradePage />),
      },
      {
        path: paths.configs.kycLimitations,
        element: guard(PERM.fiatSearchKycLimitationConfigs, <ConfigsPage selectedTab="KYC" />),
      },
      {
        path: paths.configs.fiatConfig,
        element: guard(PERM.fiatSearchFiatConfigs, <ConfigsPage selectedTab="DEPOSIT_WITHDRAW" />),
      },
      {
        path: paths.configs.platformBankAccounts,
        element: guard(
          PERM.fiatSearchPlatformBankAccountConfigs,
          <ConfigsPage selectedTab="PLATFORM_BANK_ACCOUNT" />
        ),
      },
      {
        path: paths.configs.networks,
        element: guard(
          PERM.cryptoSearchNetworkCurrencyConfigs,
          <ConfigsPage selectedTab="NETWORK_CURRENCIES" />
        ),
      },

      // OTC domain — inventory, settlements, market configs
      {
        path: paths.financial.inventory.root,
        element: guard(PERM.otcGetInventoryDashboard, <InventoryDashboardPage />),
      },
      {
        path: paths.financial.inventory.transactions,
        element: guard(PERM.otcSearchOtcProviderInventoryMovements, <InventoryTransactionsPage />),
      },
      {
        path: paths.financial.inventory.pnlHistory,
        element: guard(PERM.otcGetInventoryPnlTransactions, <InventoryPnlHistoryPage />),
      },
      {
        path: paths.financial.otc.settlements,
        element: guard(PERM.otcSearchOtcTrades, <OtcSettlementsPage />),
      },
      {
        path: paths.configs.markets.root,
        element: guard(PERM.otcSearchOtcMarketConfigs, <ConfigsPage selectedTab="MARKETS" />),
      },
      {
        path: paths.configs.markets.create,
        element: guard(PERM.otcCreateOtcMarketConfig, <CreateMarketPage />),
      },
      {
        path: paths.configs.markets.edit,
        element: guard(PERM.otcUpdateOtcMarketConfig, <EditMarketPage />),
      },

      // NOTIFICATION domain
      {
        path: paths.configs.notifications,
        element: guard(PERM.notificationSearchNotificationConfigs, <NotificationPage />),
      },

      // ADMIN domain — app configs + banners (ui-component-configs)
      {
        path: paths.configs.root,
        element: guard(PERM.adminSearchAppConfigs, <ConfigsPage selectedTab="APP" />),
      },
      {
        path: paths.configs.appVersions,
        element: guard(PERM.adminSearchAppConfigs, <ConfigsPage selectedTab="APP" />),
      },
      {
        path: paths.banners.root,
        element: guard(PERM.adminSearchUiComponentConfigs, <BannersPage />),
      },
      {
        path: paths.banners.details,
        element: guard(PERM.adminGetUiComponentConfig, <BannerPage />),
      },

      // ANNOUNCEMENTS — targeted alerts and modals
      {
        path: paths.announcements.root,
        element: guard(PERM.contentSearchAnnouncements, <AnnouncementsPage />),
      },
      {
        path: paths.announcements.create,
        element: guard(PERM.contentCreateAnnouncement, <CreateAnnouncementPage />),
      },
      {
        path: paths.announcements.edit,
        element: guard(PERM.contentGetAnnouncement, <EditAnnouncementPage />),
      },

      // MARKETING domain — gift-code campaigns
      {
        path: paths.marketing.giftCodes,
        element: guard(PERM.marketingSearchGiftCodeCampaigns, <GiftCodesPage />),
      },
      {
        // The page is nothing but the campaign list, so its read endpoint is
        // the whole screen's permission — the create/edit/audience actions
        // inside it carry their own `Can` guards.
        path: paths.marketing.campaigns,
        element: guard(PERM.marketingSearchCampaigns, <CampaignsPage />),
      },
      {
        path: paths.marketing.manualTransfers,
        element: guard(PERM.marketingSearchManualTransfers, <ManualTransfersPage />),
      },

      // CARD SERVICES domain — gift cards
      {
        path: paths.giftCards.platforms,
        element: guard(PERM.cardServiceSearchGiftCardBrands, <GiftCardPlatformsPage />),
      },
      {
        path: paths.giftCards.regions,
        element: guard(PERM.cardServiceSearchGiftCardProducts, <GiftCardRegionsPage />),
      },
      {
        path: paths.giftCards.amounts,
        element: guard(PERM.cardServiceSearchGiftCardDenominations, <GiftCardAmountsPage />),
      },
      {
        path: paths.giftCards.queue,
        element: guard(PERM.cardServiceSearchCardServiceQueue, <GiftCardQueuePage />),
      },
      {
        path: paths.giftCards.order,
        element: guard(PERM.cardServiceGetGiftCardOrder, <GiftCardOrderPage />),
      },
      {
        path: paths.giftCards.reports,
        element: guard(PERM.cardServiceReportGiftCardOrdersPerDay, <GiftCardReportsPage />),
      },
      {
        path: paths.giftCards.discountCodes,
        element: guard(PERM.cardServiceSearchGiftCardDiscountCodes, <GiftCardDiscountCodesPage />),
      },
      {
        path: paths.giftCards.discountCodeNew,
        element: guard(
          PERM.cardServiceCreateGiftCardDiscountCode,
          <GiftCardDiscountCodeCreatePage />
        ),
      },
      {
        path: paths.giftCards.discountCodeEdit,
        element: guard(
          PERM.cardServiceUpdateGiftCardDiscountCode,
          <GiftCardDiscountCodeEditPage />
        ),
      },
      {
        path: paths.giftCards.discountCode,
        element: guard(PERM.cardServiceGetGiftCardDiscountCode, <GiftCardDiscountCodeDetailPage />),
      },

      // CONTENT domain
      {
        path: paths.content.files.root,
        element: guard(PERM.contentSearchContentFiles, <ContentFilesPage />),
      },
      {
        path: paths.content.categories.root,
        element: guard(PERM.contentSearchCoinCategories, <CoinCategoriesPage />),
      },
      {
        path: paths.content.categories.create,
        element: guard(PERM.contentCreateCoinCategory, <CreateCoinCategoryPage />),
      },
      {
        path: paths.content.categories.edit,
        element: guard(PERM.contentUpdateCoinCategory, <EditCoinCategoryPage />),
      },
      {
        path: paths.content.articles.root,
        element: guard(PERM.contentSearchCoinArticles, <CoinArticlesPage />),
      },
      {
        path: paths.content.articles.create,
        element: guard(PERM.contentCreateCoinArticle, <CreateCoinArticlePage />),
      },
      {
        path: paths.content.articles.edit,
        element: guard(PERM.contentUpdateCoinArticle, <EditCoinArticlePage />),
      },
      {
        path: paths.content.faqs.root,
        element: guard(PERM.contentSearchCoinFaqs, <CoinFaqsPage />),
      },
      {
        path: paths.content.descriptions.root,
        element: guard(PERM.contentSearchCoinDescriptions, <CoinDescriptionsPage />),
      },
      {
        path: paths.content.descriptions.create,
        element: guard(PERM.contentCreateCoinDescription, <CreateCoinDescriptionPage />),
      },
      {
        path: paths.content.descriptions.edit,
        element: guard(PERM.contentUpdateCoinDescription, <EditCoinDescriptionPage />),
      },
      {
        path: paths.content.site.root,
        element: guard(PERM.contentSearchSiteContents, <SiteContentPage />),
      },
    ],
  },
];
