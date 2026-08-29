import type { Permission } from '@/auth/permissions.generated';

import { PERM } from '@/auth/permissions.generated';

import { paths } from '@/routes/paths';

// ----------------------------------------------------------------------
// Flat search index for the spotlight (⌘K / Ctrl+K).
//
// One entry per destination declared in `src/routes/sections/dashboard.tsx`.
// `permission` mirrors the `guard(PERM.x, <Page />)` of the matching route, so
// the palette never offers a destination that answers with a 403 — the filter
// in `useSpotlightItems` drops anything the current roles can't reach. An entry
// with no `permission` mirrors an unguarded route and is always listed.
//
// Routes that take a path param (`/users/:id`, `/configs/markets/:id`, …) are
// left out on purpose: there is nothing to navigate to without an id.
//
// `path` may carry a query string for pages whose internal tabs live in the
// URL, e.g. `path: `${paths.marketing.giftCodes}?tab=unique``. The whole string
// (pathname + search) is handed to the router untouched.

export type SpotlightGroup =
  'users' | 'verification' | 'financial' | 'configs' | 'banners' | 'marketing' | 'content';

type Translatable = {
  /** Human-readable name. Doubles as the i18n `defaultValue`, so an untranslated key degrades to this instead of showing the raw key. */
  title: string;
  /** Namespace-prefixed i18n key (`layout:…` / `common:…`). */
  titleKey: string;
};

export type SpotlightItem = Translatable & {
  /** Target route — pathname, optionally followed by a query string. */
  path: string;
  /** Endpoint permission the route's `PermGuard` checks. Omitted for the few routes that carry no guard, which everyone sees. */
  permission?: Permission;
  /**
   * The endpoints the destination's own sections read, for a page that is a
   * strip of independently guarded sections rather than one list. The entry
   * survives while at least one section is readable, and disappears only when
   * the role holds none of them — the same rule `useGuardedTabs` applies to the
   * strip itself, so the palette never opens a page with nothing inside it.
   */
  sections?: readonly Permission[];
  group: SpotlightGroup;
};

// ----------------------------------------------------------------------

export const SPOTLIGHT_GROUPS: Record<SpotlightGroup, Translatable> = {
  users: { title: 'Users', titleKey: 'layout:header.items.users' },
  verification: { title: 'Verification', titleKey: 'layout:header.items.verification.root' },
  financial: { title: 'Financial', titleKey: 'layout:header.items.financial-management.root' },
  configs: { title: 'Configurations', titleKey: 'layout:header.items.configs.root' },
  banners: { title: 'Banners', titleKey: 'layout:header.items.banners' },
  marketing: { title: 'Marketing', titleKey: 'layout:header.items.marketing.root' },
  content: { title: 'Content', titleKey: 'layout:header.items.content.root' },
};

// ----------------------------------------------------------------------

export const SPOTLIGHT_ITEMS: SpotlightItem[] = [
  // USER domain
  {
    title: 'Users',
    titleKey: 'layout:header.items.users',
    path: paths.users.root,
    permission: PERM.userSearchUsers,
    group: 'users',
  },
  {
    title: 'KYC requests',
    titleKey: 'layout:header.items.verification.kyc',
    path: paths.verification.kyc,
    permission: PERM.userSearchKycRequests,
    group: 'verification',
  },
  {
    title: 'KYB requests',
    titleKey: 'layout:header.items.verification.kyb',
    path: paths.verification.kyb,
    permission: PERM.userSearchLegalIdentityRequests,
    group: 'verification',
  },
  {
    title: 'Features',
    titleKey: 'layout:header.items.configs.features',
    path: paths.configs.features,
    permission: PERM.userSearchFeatures,
    group: 'configs',
  },

  // FIAT domain
  {
    title: 'Account to account',
    titleKey: 'layout:header.items.financial-management.account-to-account',
    path: paths.financial.accountToAccount,
    permission: PERM.fiatSearchFiatDeposits,
    group: 'financial',
  },
  {
    title: 'Card to card',
    titleKey: 'layout:header.items.financial-management.card-to-card',
    path: paths.financial.cardToCard,
    permission: PERM.fiatSearchFiatDeposits,
    group: 'financial',
  },
  {
    title: 'Toman withdraw',
    titleKey: 'layout:header.items.financial-management.toman-withdraw',
    path: paths.financial.tomanWithdraw,
    permission: PERM.fiatSearchFiatWithdrawals,
    group: 'financial',
  },
  {
    title: 'Crypto deposit & withdraw',
    titleKey: 'layout:header.items.financial-management.crypto-deposit-withdraw',
    path: paths.financial.cryptoDepositWithdraw,
    permission: PERM.cryptoSearchWithdraws,
    group: 'financial',
  },
  {
    title: 'Manual trades',
    titleKey: 'layout:header.items.financial-management.manual-trade',
    path: paths.financial.manualTrade,
    permission: PERM.reportSearchManualTrades,
    group: 'financial',
  },
  {
    title: 'KYC limitations',
    titleKey: 'layout:header.items.configs.kyc-limitations',
    path: paths.configs.kycLimitations,
    permission: PERM.fiatSearchKycLimitationConfigs,
    group: 'configs',
  },
  {
    title: 'Fiat config',
    titleKey: 'layout:header.items.configs.fiat-config',
    path: paths.configs.fiatConfig,
    permission: PERM.fiatSearchFiatConfigs,
    group: 'configs',
  },
  {
    title: 'Platform bank accounts',
    titleKey: 'layout:header.items.configs.platform-bank-accounts',
    path: paths.configs.platformBankAccounts,
    permission: PERM.fiatSearchPlatformBankAccountConfigs,
    group: 'configs',
  },
  {
    title: 'Networks',
    titleKey: 'layout:header.items.configs.networks',
    path: paths.configs.networks,
    permission: PERM.cryptoSearchNetworkCurrencyConfigs,
    group: 'configs',
  },

  // OTC domain
  {
    title: 'Inventory dashboard',
    titleKey: 'common:inventory.dashboard-title',
    path: paths.financial.inventory.root,
    permission: PERM.otcGetInventoryDashboard,
    group: 'financial',
  },
  {
    title: 'Inventory movements',
    titleKey: 'common:inventory.movements-title',
    path: paths.financial.inventory.movements,
    permission: PERM.otcSearchOtcProviderInventoryMovements,
    group: 'financial',
  },
  {
    title: 'Inventory configs',
    titleKey: 'common:inventory.configs-title',
    path: paths.financial.inventory.configs.root,
    permission: PERM.otcSearchOtcProviderInventoryConfigs,
    group: 'financial',
  },
  {
    title: 'Inventory alerts',
    titleKey: 'common:inventory.alerts-title',
    path: paths.financial.inventory.alerts,
    permission: PERM.otcGetInventoryAlerts,
    group: 'financial',
  },
  {
    title: 'Inventory reports',
    titleKey: 'common:inventory.reports-title',
    path: paths.financial.inventory.reports,
    permission: PERM.otcGetInventoryPnlReport,
    group: 'financial',
  },
  {
    title: 'OTC settlements',
    titleKey: 'layout:header.items.financial-management.otc',
    path: paths.financial.otc.settlements,
    permission: PERM.otcSearchOtcTrades,
    group: 'financial',
  },
  {
    title: 'Markets',
    titleKey: 'layout:header.items.configs.markets',
    path: paths.configs.markets.root,
    permission: PERM.otcSearchOtcMarketConfigs,
    group: 'configs',
  },
  {
    title: 'New market',
    titleKey: 'common:create-new-market',
    path: paths.configs.markets.create,
    permission: PERM.otcCreateOtcMarketConfig,
    group: 'configs',
  },

  // NOTIFICATION domain
  {
    title: 'Notifications',
    titleKey: 'layout:header.items.configs.notifications',
    path: paths.configs.notifications,
    permission: PERM.notificationSearchNotificationConfigs,
    group: 'configs',
  },

  // ADMIN domain
  {
    title: 'App versions',
    titleKey: 'layout:header.items.configs.app-versions',
    path: paths.configs.appVersions,
    permission: PERM.adminSearchAppConfigs,
    group: 'configs',
  },
  {
    title: 'Banners',
    titleKey: 'layout:header.items.banners',
    path: paths.banners.root,
    permission: PERM.adminSearchUiComponentConfigs,
    group: 'banners',
  },

  // MARKETING domain
  {
    title: 'Gift codes',
    titleKey: 'layout:header.items.marketing.gift-codes',
    path: paths.marketing.giftCodes,
    permission: PERM.marketingSearchGiftCodeCampaigns,
    group: 'marketing',
  },
  {
    title: 'Campaigns',
    titleKey: 'layout:header.items.marketing.campaigns',
    path: paths.marketing.campaigns,
    // The route itself is still unguarded (there is a TODO on it), but the page
    // is nothing but the campaign list, so a role that cannot read that list
    // has no reason to be offered the destination.
    permission: PERM.marketingSearchCampaigns,
    group: 'marketing',
  },
  {
    title: 'Manual transfers',
    titleKey: 'layout:header.items.marketing.manual-transfers',
    path: paths.marketing.manualTransfers,
    permission: PERM.marketingSearchManualTransfers,
    group: 'marketing',
  },

  // CONTENT domain
  {
    title: 'Media files',
    titleKey: 'layout:header.items.content.files',
    path: paths.content.files.root,
    permission: PERM.contentSearchContentFiles,
    group: 'content',
  },
  {
    title: 'Categories',
    titleKey: 'layout:header.items.content.categories',
    path: paths.content.categories.root,
    permission: PERM.contentSearchCoinCategories,
    group: 'content',
  },
  {
    title: 'Create category',
    titleKey: 'common:content.create-category',
    path: paths.content.categories.create,
    permission: PERM.contentCreateCoinCategory,
    group: 'content',
  },
  {
    title: 'Articles',
    titleKey: 'layout:header.items.content.articles',
    path: paths.content.articles.root,
    permission: PERM.contentSearchCoinArticles,
    group: 'content',
  },
  {
    title: 'Create article',
    titleKey: 'common:content.create-article',
    path: paths.content.articles.create,
    permission: PERM.contentCreateCoinArticle,
    group: 'content',
  },
  {
    title: 'FAQs',
    titleKey: 'layout:header.items.content.faqs',
    path: paths.content.faqs.root,
    permission: PERM.contentSearchCoinFaqs,
    group: 'content',
  },
  {
    title: 'Coin descriptions',
    titleKey: 'layout:header.items.content.descriptions',
    path: paths.content.descriptions.root,
    permission: PERM.contentSearchCoinDescriptions,
    group: 'content',
  },
  {
    title: 'Create coin description',
    titleKey: 'common:content.create-description',
    path: paths.content.descriptions.create,
    permission: PERM.contentCreateCoinDescription,
    group: 'content',
  },
  {
    title: 'Site content',
    titleKey: 'layout:header.items.content.site',
    path: paths.content.site.root,
    permission: PERM.contentSearchSiteContents,
    group: 'content',
  },
];
