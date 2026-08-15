import type { Permission } from '@/auth/permissions.generated';

import { Navigate } from 'react-router';

import { paths } from '@/routes/paths';

import { AccessForbidden } from '@/pages/error/403';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------
// Landing route (`/`). Sends the user to the first section they can reach so a
// non-`user` admin isn't dropped onto the (guarded) users page. Order defines
// precedence. Each section is gated on the SAME specific endpoint permission its
// route uses, so the user lands on the first page they can actually read.

const HOME_SECTIONS: { perm: Permission; path: string }[] = [
  // USER
  { perm: PERM.userSearchUsers, path: paths.users.root },
  { perm: PERM.userSearchFeatures, path: paths.configs.features },
  // VERIFICATION
  { perm: PERM.userSearchKycRequests, path: paths.verification.kyc },
  { perm: PERM.userSearchLegalIdentityRequests, path: paths.verification.kyb },
  // FIAT
  {
    perm: PERM.fiatSearchFiatDeposits,
    path: paths.financial.accountToAccount,
  },
  {
    perm: PERM.fiatSearchFiatWithdrawals,
    path: paths.financial.tomanWithdraw,
  },
  {
    perm: PERM.fiatSearchKycLimitationConfigs,
    path: paths.configs.kycLimitations,
  },
  {
    perm: PERM.fiatSearchPlatformBankAccountConfigs,
    path: paths.configs.platformBankAccounts,
  },
  { perm: PERM.fiatSearchFiatConfigs, path: paths.configs.fiatConfig },
  // CRYPTO
  {
    perm: PERM.cryptoSearchWithdraws,
    path: paths.financial.cryptoDepositWithdraw,
  },
  {
    perm: PERM.cryptoSearchNetworkCurrencyConfigs,
    path: paths.configs.networks,
  },
  // OTC
  {
    perm: PERM.otcGetInventoryDashboard,
    path: paths.financial.inventory.root,
  },
  { perm: PERM.otcSearchOtcTrades, path: paths.financial.otc.settlements },
  { perm: PERM.reportSearchManualTrades, path: paths.financial.manualTrade },
  {
    perm: PERM.otcSearchOtcMarketConfigs,
    path: paths.configs.markets.root,
  },
  // NOTIFICATION
  {
    perm: PERM.notificationSearchNotificationConfigs,
    path: paths.configs.notifications,
  },
  // ADMIN
  { perm: PERM.adminSearchAppConfigs, path: paths.configs.root },
  { perm: PERM.adminSearchUiComponentConfigs, path: paths.banners.root },
  // CONTENT
  {
    perm: PERM.contentSearchCoinCategories,
    path: paths.content.categories.root,
  },
  { perm: PERM.contentSearchCoinArticles, path: paths.content.articles.root },
  { perm: PERM.contentSearchCoinFaqs, path: paths.content.faqs.root },
  {
    perm: PERM.contentSearchCoinDescriptions,
    path: paths.content.descriptions.root,
  },
  { perm: PERM.contentSearchSiteContents, path: paths.content.site.root },
  { perm: PERM.contentSearchContentFiles, path: paths.content.files.root },
];

export const HomeRedirect = () => {
  const { can } = useRoles();

  const target = HOME_SECTIONS.find((section) => can(section.perm));

  if (!target) return <AccessForbidden />;

  return <Navigate to={target.path} replace />;
};
