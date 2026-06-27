import type { NavItemDataProps, NavMainProps } from './dashboard/types';

import { paths } from '@/routes/paths';

import { useTranslate } from '@/locales';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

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
      perm: PERM.searchUsersApiV1AdminUsersGet,
    },
    {
      title: t('header.items.authentication'),
      path: paths.kyc.root,
      domain: 'user',
      perm: PERM.searchKycRequestsApiV1AdminKycRequestsGet,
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
              perm: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
            },
            {
              title: t('header.items.financial-management.card-to-card'),
              path: paths.financial.cardToCard,
              domain: 'fiat',
              perm: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
            },
            {
              title: t('header.items.financial-management.toman-withdraw'),
              path: paths.financial.tomanWithdraw,
              domain: 'fiat',
              perm: PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
            },
            {
              title: t('header.items.financial-management.crypto-withdraw'),
              path: paths.financial.cryptoWithdraw,
              domain: 'fiat',
              perm: PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
            },
            {
              title: t('header.items.financial-management.asset-management'),
              path: paths.financial.root,
              domain: 'fiat',
              perm: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
            },
            {
              title: t('header.items.financial-management.inventory'),
              path: paths.financial.inventory.root,
              domain: 'otc',
              perm: PERM.getInventoryDashboardApiV1AdminOtcInventoryDashboardGet,
            },
            {
              title: t('header.items.financial-management.otc'),
              path: paths.financial.otc.settlements,
              domain: 'otc',
              perm: PERM.searchOtcTradesApiV1AdminOtcTradesGet,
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
              domain: 'notification',
              perm: PERM.searchNotificationConfigsApiV1AdminNotificationConfigsGet,
            },
            {
              title: t('header.items.configs.features'),
              path: paths.configs.features,
              domain: 'user',
              perm: PERM.searchFeaturesApiV1AdminFeaturesGet,
            },
            {
              title: t('header.items.configs.app-versions'),
              path: paths.configs.appVersions,
              domain: 'admin',
              perm: PERM.searchAppConfigsApiV1AdminAppConfigsGet,
            },
            {
              title: t('header.items.configs.markets'),
              path: paths.configs.markets.root,
              domain: 'otc',
              perm: PERM.searchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet,
            },
            {
              title: t('header.items.configs.kyc-limitations'),
              path: paths.configs.kycLimitations,
              domain: 'fiat',
              perm: PERM.searchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet,
            },
            {
              title: t('header.items.configs.platform-bank-accounts'),
              path: paths.configs.platformBankAccounts,
              domain: 'fiat',
              perm: PERM.searchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet,
            },
            {
              title: t('header.items.configs.fiat-config'),
              path: paths.configs.fiatConfig,
              domain: 'fiat',
              perm: PERM.searchFiatConfigsApiV1AdminFiatConfigsGet,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.banners'),
      path: paths.banners.root,
      domain: 'admin',
      perm: PERM.searchUiComponentConfigsApiV1AdminUiComponentConfigsGet,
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
              perm: PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet,
            },
            {
              title: t('header.items.content.articles'),
              path: paths.content.articles.root,
              domain: 'content',
              perm: PERM.searchCoinArticlesApiV1AdminContentArticlesGet,
            },
            {
              title: t('header.items.content.faqs'),
              path: paths.content.faqs.root,
              domain: 'content',
              perm: PERM.searchCoinFaqsApiV1AdminContentFaqsGet,
            },
            {
              title: t('header.items.content.descriptions'),
              path: paths.content.descriptions.root,
              domain: 'content',
              perm: PERM.searchCoinDescriptionsApiV1AdminContentDescriptionsGet,
            },
            {
              title: t('header.items.content.site'),
              path: paths.content.site.root,
              domain: 'content',
              perm: PERM.searchSiteContentsApiV1AdminContentSiteGet,
            },
            {
              title: t('header.items.content.files'),
              path: paths.content.files.root,
              domain: 'content',
              perm: PERM.searchContentFilesApiV1AdminContentFilesGet,
            },
          ],
        },
      ],
    },
  ];

  // Prefer the specific endpoint `perm` (matching the route-level PermGuard) and
  // fall back to the coarse `domain` for any item that hasn't been mapped yet.
  const canSee = (item: { perm?: NavItemDataProps['perm']; domain?: NavItemDataProps['domain'] }) =>
    item.perm ? can(item.perm) : !item.domain || canReadDomain(item.domain);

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
