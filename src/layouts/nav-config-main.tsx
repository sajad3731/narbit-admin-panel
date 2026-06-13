import type { NavMainProps } from './dashboard/types';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

export const UseNavData = () => {
  const { t } = useTranslate('layout');

  const navData: NavMainProps['data'] = [
    {
      title: t('header.items.users'),
      path: paths.users.root,
    },
    {
      title: t('header.items.authentication'),
      path: paths.kyc.root,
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
            },
            {
              title: t('header.items.financial-management.card-to-card'),
              path: paths.financial.cardToCard,
            },
            {
              title: t('header.items.financial-management.toman-withdraw'),
              path: paths.financial.tomanWithdraw,
            },
            {
              title: t('header.items.financial-management.crypto-withdraw'),
              path: paths.financial.cryptoWithdraw,
            },
            {
              title: t('header.items.financial-management.asset-management'),
              path: paths.financial.root,
            },
            {
              title: t('header.items.financial-management.inventory'),
              path: paths.financial.inventory.root,
            },
            {
              title: t('header.items.financial-management.otc'),
              path: paths.financial.otc.settlements,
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
            },
            {
              title: t('header.items.configs.features'),
              path: paths.configs.features,
            },
            {
              title: t('header.items.configs.app-versions'),
              path: paths.configs.appVersions,
            },
            {
              title: t('header.items.configs.markets'),
              path: paths.configs.markets.root,
            },
            {
              title: t('header.items.configs.kyc-limitations'),
              path: paths.configs.kycLimitations,
            },
            {
              title: t('header.items.configs.networks'),
              path: paths.configs.networks,
            },
            {
              title: t('header.items.configs.platform-bank-accounts'),
              path: paths.configs.platformBankAccounts,
            },
            {
              title: t('header.items.configs.fiat-config'),
              path: paths.configs.fiatConfig,
            },
          ],
        },
      ],
    },
    {
      title: t('header.items.banners'),
      path: paths.banners.root,
    },
    {
      title: t('header.items.content.root'),
      path: paths.content.root,
      deepMatch: true,
      children: [
        {
          items: [
            { title: t('header.items.content.categories'), path: paths.content.categories.root },
            { title: t('header.items.content.articles'), path: paths.content.articles.root },
            { title: t('header.items.content.faqs'), path: paths.content.faqs.root },
            {
              title: t('header.items.content.descriptions'),
              path: paths.content.descriptions.root,
            },
            { title: t('header.items.content.site'), path: paths.content.site.root },
            { title: t('header.items.content.files'), path: paths.content.files.root },
          ],
        },
      ],
    },
  ];
  return { navData };
};
