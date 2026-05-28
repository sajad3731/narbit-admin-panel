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
      title: t('header.items.financial-management'),
      path: paths.financial.root,
    },
    {
      title: t('header.items.features'),
      path: paths.features.root,
    },
    {
      title: t('header.items.notifications'),
      path: paths.notifications.root,
    },
    {
      title: t('header.items.banners'),
      path: paths.banners.root,
    },
    {
      title: t('header.items.inventory'),
      path: paths.inventory.root,
    },
    {
      title: t('header.items.otc'),
      path: paths.otc.settlements,
    },
    {
      title: t('header.items.configs'),
      path: paths.configs.root,
      // children: [
      //   {
      //     items: [
      //       {
      //         title: t('banners'),
      //         path: paths.banners.root,
      //       },
      //     ],
      //   },
      // ],
    },
  ];
  return { navData };
};
