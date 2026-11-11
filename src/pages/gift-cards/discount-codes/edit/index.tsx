import type { FC } from 'react';

import { Alert, Button, Stack } from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { LoadingSection } from '@/components/loading-section';

import { useDiscountCode } from '@/domains/gift-cards/hooks/useDiscountCodes';
import { useTranslate } from '@/locales';
import { NotFound } from '@/pages/error/404';
import { RouterLink } from '@/routes/components';
import { useParams } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { DiscountForm } from '../components/discount-form';
import { discountPath } from '../utils';
import { GuideButton } from '../../components/guide/guide-button';

// ----------------------------------------------------------------------

const DiscountCodeEditPage: FC = () => {
  const { t } = useTranslate('common');
  const { id = '' } = useParams();
  const { data: code, isPending, isError } = useDiscountCode(id);

  if (isPending) return <LoadingSection show />;
  if (isError || !code) return <NotFound />;

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <CustomBreadcrumbs
        heading={t('gift-card.discount.edit')}
        links={[
          { name: t('gift-card.discount.title'), href: paths.giftCards.discountCodes },
          { name: code.code, href: discountPath(id) },
          { name: t('gift-card.actions.edit') },
        ]}
        action={<GuideButton guide="discount-form" />}
      />
      {code.is_deleted ? (
        // A deleted code only reads: the API answers any write with a 409.
        <Alert
          severity="warning"
          action={
            <Button component={RouterLink} href={discountPath(id)} color="inherit" size="small">
              {t('gift-card.discount.view')}
            </Button>
          }
        >
          {t('gift-card.discount.deleted-help')}
        </Alert>
      ) : (
        <DiscountForm code={code} />
      )}
    </Stack>
  );
};

export default DiscountCodeEditPage;
