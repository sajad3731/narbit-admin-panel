import type { NavItemDataProps, NavMainProps } from './dashboard/types';

import { paths } from '@/routes/paths';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';

// ----------------------------------------------------------------------

export const UseNavData = () => {
  const { t } = useTranslate('layout');
  const { canReadDomain } = useRoles();

  // Each entry carries the `domain` that matches the route-level RoleGuard in
  // src/routes/sections/dashboard.tsx, so the nav never offers a 403 dead-end.
  const navData: NavMainProps['data'] = [
    {
      title: t('header.items.users'),
      path: paths.users.root,
      domain: 'user',
    },
    {
      title: t('header.items.authentication'),
      path: paths.kyc.root,
      domain: 'user',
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
            },
            {
              title: t('header.items.financial-management.card-to-card'),
              path: paths.financial.cardToCard,
              domain: 'fiat',
            },
            {
              title: t('header.items.financial-management.toman-withdraw'),
              path: paths.financial.tomanWithdraw,
              domain: 'fiat',
            },
            {
              title: t('header.items.financial-management.crypto-withdraw'),
              path: paths.financial.cryptoWithdraw,
              domain: 'fiat',
            },
            {
              title: t('header.items.financial-management.asset-management'),
              path: paths.financial.root,
            },
            {
              title: t('header.items.financial-management.inventory'),
              path: paths.financial.inventory.root,
              domain: 'otc',
            },
            {
              title: t('header.items.financial-management.otc'),
              path: paths.financial.otc.settlements,
              domain: 'otc',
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
            },
            {
              title: t('header.items.configs.features'),
              path: paths.configs.features,
              domain: 'user',
            },
            {
              title: t('header.items.configs.app-versions'),
              path: paths.configs.appVersions,
              domain: 'admin',
            },
            {
              title: t('header.items.configs.markets'),
              path: paths.configs.markets.root,
              domain: 'otc',
            },
            {
              title: t('header.items.configs.kyc-limitations'),
              path: paths.configs.kycLimitations,
              domain: 'fiat',
            },
            {
              title: t('header.items.configs.platform-bank-accounts'),
              path: paths.configs.platformBankAccounts,
              domain: 'fiat',
            },
            {
              title: t('header.items.configs.fiat-config'),
              path: paths.configs.fiatConfig,
              domain: 'fiat',
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.banners'),
      path: paths.banners.root,
      domain: 'admin',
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
            },
            {
              title: t('header.items.content.articles'),
              path: paths.content.articles.root,
              domain: 'content',
            },
            {
              title: t('header.items.content.faqs'),
              path: paths.content.faqs.root,
              domain: 'content',
            },
            {
              title: t('header.items.content.descriptions'),
              path: paths.content.descriptions.root,
              domain: 'content',
            },
            {
              title: t('header.items.content.site'),
              path: paths.content.site.root,
              domain: 'content',
            },
            {
              title: t('header.items.content.files'),
              path: paths.content.files.root,
              domain: 'content',
            },
          ],
        },
      ],
    },
  ];

  // Drop items the user can't reach: filter sub-items by their domain, then drop
  // any top-level entry that has no visible children and no own accessible domain.
  const visibleNavData = navData.reduce<NavItemDataProps[]>((acc, item) => {
    if (item.children) {
      const groups = item.children
        .map((group) => ({
          ...group,
          items: group.items.filter((sub) => !sub.domain || canReadDomain(sub.domain)),
        }))
        .filter((group) => group.items.length > 0);

      if (groups.length > 0) acc.push({ ...item, children: groups });
      return acc;
    }

    if (!item.domain || canReadDomain(item.domain)) acc.push(item);
    return acc;
  }, []);

  return { navData: visibleNavData };
};
