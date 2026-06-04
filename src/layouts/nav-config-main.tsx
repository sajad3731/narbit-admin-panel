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
    },
    {
      title: t('header.items.content'),
      path: paths.content.root,
      deepMatch: true,
      children: [
        {
          items: [
            { title: t('header.items.content-categories'), path: paths.content.categories.root },
            { title: t('header.items.content-articles'), path: paths.content.articles.root },
            { title: t('header.items.content-faqs'), path: paths.content.faqs.root },
            {
              title: t('header.items.content-descriptions'),
              path: paths.content.descriptions.root,
            },
            { title: t('header.items.content-site'), path: paths.content.site.root },
            { title: t('header.items.content-files'), path: paths.content.files.root },
          ],
        },
      ],
    },
  ];
  return { navData };
};
