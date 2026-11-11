import type { NavItemDataProps, NavMainProps } from './dashboard/types';

import { paths } from '@/routes/paths';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

export const UseNavData = () => {
  const { t } = useTranslate('layout');
  const { can, canReadDomain } = useRoles();

  // Each entry carries the `perm` that matches the route-level PermGuard in
  // src/routes/sections/dashboard.tsx (falling back to `domain`), so the nav
  // never offers a 403 dead-end.
  const navData: NavMainProps['data'] = [
    {
      title: t('header.items.users'),
      path: paths.users.root,
      domain: 'user',
      perm: PERM.userSearchUsers,
    },
    {
      title: t('header.items.verification.root'),
      path: paths.verification.root,
      deepMatch: true,
      children: [
        {
          items: [
            {
              title: t('header.items.verification.kyc'),
              path: paths.verification.kyc,
              domain: 'user',
              perm: PERM.userSearchKycRequests,
            },
            {
              title: t('header.items.verification.kyb'),
              path: paths.verification.kyb,
              domain: 'user',
              perm: PERM.userSearchLegalIdentityRequests,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.financial-management.root'),
      path: paths.financial.root,
      children: [
        {
          items: [
            {
              title: t('header.items.financial-management.account-to-account'),
              path: paths.financial.accountToAccount,
              domain: 'fiat',
              perm: PERM.fiatSearchFiatDeposits,
            },
            {
              title: t('header.items.financial-management.card-to-card'),
              path: paths.financial.cardToCard,
              domain: 'fiat',
              perm: PERM.fiatSearchFiatDeposits,
            },
            {
              title: t('header.items.financial-management.toman-withdraw'),
              path: paths.financial.tomanWithdraw,
              domain: 'fiat',
              perm: PERM.fiatSearchFiatWithdrawals,
            },
            {
              title: t('header.items.financial-management.unassigned-payments'),
              path: paths.financial.unassignedPayments,
              domain: 'fiat',
              perm: PERM.fiatSearchIdentifiedDeposits,
            },
            {
              title: t('header.items.financial-management.crypto-deposit-withdraw'),
              path: paths.financial.cryptoDepositWithdraw,
              perm: PERM.cryptoSearchWithdraws,
            },
            {
              title: t('header.items.financial-management.inventory'),
              path: paths.financial.inventory.root,
              domain: 'otc',
              perm: PERM.otcGetInventoryDashboard,
            },
            {
              title: t('header.items.financial-management.otc'),
              path: paths.financial.otc.settlements,
              domain: 'otc',
              perm: PERM.otcSearchOtcTrades,
            },
            {
              title: t('header.items.financial-management.manual-trade'),
              path: paths.financial.manualTrade,
              domain: 'otc',
              perm: PERM.reportSearchManualTrades,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.configs.root'),
      path: paths.configs.root,
      children: [
        {
          items: [
            {
              title: t('header.items.configs.notifications'),
              path: paths.configs.notifications,
              perm: PERM.notificationSearchNotificationConfigs,
            },
            {
              title: t('header.items.configs.features'),
              path: paths.configs.features,
              perm: PERM.userSearchFeatures,
            },
            {
              title: t('header.items.configs.app-versions'),
              path: paths.configs.appVersions,
              perm: PERM.adminSearchAppConfigs,
            },
            {
              title: t('header.items.configs.markets'),
              path: paths.configs.markets.root,
              perm: PERM.otcSearchOtcMarketConfigs,
            },
            {
              title: t('header.items.configs.kyc-limitations'),
              path: paths.configs.kycLimitations,
              perm: PERM.fiatSearchKycLimitationConfigs,
            },
            {
              title: t('header.items.configs.platform-bank-accounts'),
              path: paths.configs.platformBankAccounts,
              perm: PERM.fiatSearchPlatformBankAccountConfigs,
            },
            {
              title: t('header.items.configs.fiat-config'),
              path: paths.configs.fiatConfig,
              perm: PERM.fiatSearchFiatConfigs,
            },
            {
              title: t('header.items.configs.networks'),
              path: paths.configs.networks,
              perm: PERM.cryptoSearchNetworkCurrencyConfigs,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.banners'),
      path: paths.banners.root,
      domain: 'admin',
      perm: PERM.adminSearchUiComponentConfigs,
    },
    {
      title: t('header.items.announcements'),
      path: paths.announcements.root,
      deepMatch: true,
      perm: PERM.contentSearchAnnouncements,
    },
    {
      title: t('header.items.marketing.root'),
      path: paths.marketing.root,
      // perm: PERM.marketingSearchGiftCodeCampaigns,
      children: [
        {
          items: [
            {
              title: t('header.items.marketing.gift-codes'),
              path: paths.marketing.giftCodes,
              perm: PERM.marketingSearchGiftCodeCampaigns,
            },
            {
              title: t('header.items.marketing.campaigns'),
              path: paths.marketing.campaigns,
              perm: PERM.marketingSearchCampaigns,
            },
            {
              title: t('header.items.marketing.manual-transfers'),
              path: paths.marketing.manualTransfers,
              perm: PERM.marketingSearchManualTransfers,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.gift-cards.root'),
      path: paths.giftCards.root,
      children: [
        {
          items: [
            {
              title: t('header.items.gift-cards.queue'),
              path: paths.giftCards.queue,
              perm: PERM.cardServiceSearchCardServiceQueue,
            },
            {
              title: t('header.items.gift-cards.platforms'),
              path: paths.giftCards.platforms,
              perm: PERM.cardServiceSearchGiftCardBrands,
            },
            {
              title: t('header.items.gift-cards.discount-codes'),
              path: paths.giftCards.discountCodes,
              perm: PERM.cardServiceSearchGiftCardDiscountCodes,
            },
            {
              title: t('header.items.gift-cards.reports'),
              path: paths.giftCards.reports,
              perm: PERM.cardServiceReportGiftCardOrdersPerDay,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.content.root'),
      path: paths.content.root,
      deepMatch: true,
      children: [
        {
          items: [
            {
              title: t('header.items.content.categories'),
              path: paths.content.categories.root,
              domain: 'content',
              perm: PERM.contentSearchCoinCategories,
            },
            {
              title: t('header.items.content.articles'),
              path: paths.content.articles.root,
              domain: 'content',
              perm: PERM.contentSearchCoinArticles,
            },
            {
              title: t('header.items.content.faqs'),
              path: paths.content.faqs.root,
              domain: 'content',
              perm: PERM.contentSearchCoinFaqs,
            },
            {
              title: t('header.items.content.descriptions'),
              path: paths.content.descriptions.root,
              domain: 'content',
              perm: PERM.contentSearchCoinDescriptions,
            },
            {
              title: t('header.items.content.site'),
              path: paths.content.site.root,
              domain: 'content',
              perm: PERM.contentSearchSiteContents,
            },
            {
              title: t('header.items.content.files'),
              path: paths.content.files.root,
              domain: 'content',
              perm: PERM.contentSearchContentFiles,
            },
          ],
        },
      ],
    },
  ];

  // Prefer the specific endpoint `perm` (matching the route-level PermGuard) and
  // fall back to the coarse `domain` for any item that hasn't been mapped yet.
  const canSee = (item: {
    perm?: NavItemDataProps['perm'];
    domain?: NavItemDataProps['domain'];
  }) => (item.perm ? can(item.perm) : !item.domain || canReadDomain(item.domain));

  // Drop items the user can't reach: filter sub-items, then drop any top-level
  // entry that has no visible children and isn't itself reachable.
  const visibleNavData = navData.reduce<NavItemDataProps[]>((acc, item) => {
    if (item.children) {
      const groups = item.children
        .map((group) => ({
          ...group,
          items: group.items.filter((sub) => canSee(sub)),
        }))
        .filter((group) => group.items.length > 0);

      if (groups.length > 0) acc.push({ ...item, children: groups });
      return acc;
    }

    if (canSee(item)) acc.push(item);
    return acc;
  }, []);

  return { navData: visibleNavData };
};
