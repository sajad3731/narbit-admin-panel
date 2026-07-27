import type { Permission } from '@/auth/permissions.generated';

import { Navigate } from 'react-router';

import { paths } from '@/routes/paths';

import { AccessForbidden } from '@/pages/error/403';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

// ----------------------------------------------------------------------
// Landing route (`/`). Sends the user to the first section they can reach so a
// non-`user` admin isn't dropped onto the (guarded) users page. Order defines
// precedence. Each section is gated on the SAME specific endpoint permission its
// route uses, so the user lands on the first page they can actually read.

const HOME_SECTIONS: { perm: Permission; path: string }[] = [
  // USER
  { perm: PERM.searchUsersApiV1AdminUsersGet, path: paths.users.root },
  { perm: PERM.searchKycRequestsApiV1AdminKycRequestsGet, path: paths.kyc.root },
  { perm: PERM.searchFeaturesApiV1AdminFeaturesGet, path: paths.configs.features },
  // FIAT
  {
    perm: PERM.searchFiatDepositsApiV1AdminFiatDepositsGet,
    path: paths.financial.accountToAccount,
  },
  {
    perm: PERM.searchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet,
    path: paths.financial.tomanWithdraw,
  },
  {
    perm: PERM.searchKycLimitationConfigsApiV1AdminFiatKycLimitationConfigsGet,
    path: paths.configs.kycLimitations,
  },
  {
    perm: PERM.searchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet,
    path: paths.configs.platformBankAccounts,
  },
  { perm: PERM.searchFiatConfigsApiV1AdminFiatConfigsGet, path: paths.configs.fiatConfig },
  // OTC
  {
    perm: PERM.getInventoryDashboardApiV1AdminOtcInventoryDashboardGet,
    path: paths.financial.inventory.root,
  },
  { perm: PERM.searchOtcTradesApiV1AdminOtcTradesGet, path: paths.financial.otc.settlements },
  {
    perm: PERM.searchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet,
    path: paths.configs.markets.root,
  },
  // NOTIFICATION
  {
    perm: PERM.searchNotificationConfigsApiV1AdminNotificationConfigsGet,
    path: paths.configs.notifications,
  },
  // ADMIN
  { perm: PERM.searchAppConfigsApiV1AdminAppConfigsGet, path: paths.configs.root },
  { perm: PERM.searchUiComponentConfigsApiV1AdminUiComponentConfigsGet, path: paths.banners.root },
  // CONTENT
  {
    perm: PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet,
    path: paths.content.categories.root,
  },
  { perm: PERM.searchCoinArticlesApiV1AdminContentArticlesGet, path: paths.content.articles.root },
  { perm: PERM.searchCoinFaqsApiV1AdminContentFaqsGet, path: paths.content.faqs.root },
  {
    perm: PERM.searchCoinDescriptionsApiV1AdminContentDescriptionsGet,
    path: paths.content.descriptions.root,
  },
  { perm: PERM.searchSiteContentsApiV1AdminContentSiteGet, path: paths.content.site.root },
  { perm: PERM.searchContentFilesApiV1AdminContentFilesGet, path: paths.content.files.root },
];

export const HomeRedirect = () => {
  const { can } = useRoles();

  const target = HOME_SECTIONS.find((section) => can(section.perm));

  if (!target) return <AccessForbidden />;

  return <Navigate to={target.path} replace />;
};
