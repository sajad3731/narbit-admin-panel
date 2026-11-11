import type { FC } from 'react';

import { Stack } from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { useTranslate } from '@/locales';
import { paths } from '@/routes/paths';

import { DiscountForm } from '../components/discount-form';
import { GuideButton } from '../../components/guide/guide-button';

// ----------------------------------------------------------------------

const DiscountCodeCreatePage: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <CustomBreadcrumbs
        heading={t('gift-card.discount.create')}
        links={[
          { name: t('gift-card.discount.title'), href: paths.giftCards.discountCodes },
          { name: t('gift-card.discount.create') },
        ]}
        action={<GuideButton guide="discount-form" />}
      />
      <DiscountForm />
    </Stack>
  );
};

export default DiscountCodeCreatePage;
