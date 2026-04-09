import type { NavMainProps } from './dashboard/types';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const UseNavData = () => {
  const { t } = useTranslate('layout');

  const navData: NavMainProps['data'] = [
    {
      title: t('header.items.users'),
      path: '/',
      icon: <Iconify width={22} icon="solar:home-angle-bold-duotone" />,
    },
    {
      title: t('header.items.authentication'),
      path: '',
      icon: <Iconify width={22} icon="solar:atom-bold-duotone" />,
      children: [
        {
          subheader: '',
          items: [
            { title: t('header.items.authentication'), path: '' },
            { title: t('header.items.authentication'), path: '' },
          ],
        },
      ],
    },
    {
      title: t('header.items.financial-management'),
      path: '/pages',
      icon: <Iconify width={22} icon="solar:file-bold-duotone" />,
    },
    {
      title: t('header.items.features'),
      icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
      path: '',
    },
    {
      title: t('header.items.notification'),
      icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
      path: '',
    },
    {
      title: t('header.items.configs'),
      icon: <Iconify width={22} icon="solar:notebook-bold-duotone" />,
      path: '',
    },
  ];
  return { navData };
};
