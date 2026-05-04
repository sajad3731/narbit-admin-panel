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
      // icon: <Iconify width={22} icon="solar:home-angle-bold-duotone" />,
    },
    {
      title: t('header.items.authentication'),
      path: paths.kyc.root,
      // icon: <Iconify width={22} icon="solar:atom-bold-duotone" />,
    },
    {
      disabled: true,
      title: t('header.items.financial-management'),
      path: paths.financial.root,
      // icon: <Iconify width={22} icon="solar:file-bold-duotone" />,
    },
    {
      disabled: true,
      title: t('header.items.features'),
      path: paths.features.root,
      // icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
    },
    {
      disabled: true,
      title: t('header.items.notifications'),
      path: paths.notifications.root,
      // icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
    },
    {
      disabled: true,
      title: t('header.items.configs'),
      path: paths.configs.root,
      // icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
    },
  ];
  return { navData };
};
