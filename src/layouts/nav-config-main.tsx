import type { NavMainProps } from './dashboard/types';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const UseNavData = () => {
  const { t } = useTranslate('layout');

  const navData: NavMainProps['data'] = [
    {
      title: t('header.items.users'),
      path: paths.users.root,
      icon: <Iconify width={22} icon="solar:home-angle-bold-duotone" />,
    },
    {
      title: t('header.items.authentication'),
      path: paths.auth.root,
      icon: <Iconify width={22} icon="solar:atom-bold-duotone" />,
      children: [
        {
          items: [
            { title: t('header.items.authentication'), path: paths.auth.root1 },
            { title: t('header.items.authentication'), path: paths.auth.root2 },
          ],
        },
      ],
    },
    {
      title: t('header.items.financial-management'),
      icon: <Iconify width={22} icon="solar:file-bold-duotone" />,
      path: paths.financial.root,
    },
    {
      title: t('header.items.features'),
      icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
      path: paths.features.root,
    },
    {
      title: t('header.items.notifications'),
      icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
      path: paths.notifications.root,
    },
    {
      title: t('header.items.configs'),
      icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
      path: paths.configs.root,
    },
  ];
  return { navData };
};
