import type { FC } from 'react';
import type { ShowCurrencyProps } from './types';

import { Stack, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

export const ShowCurrency: FC<ShowCurrencyProps> = ({
  value,
  currencyType,
  stackProps,
  typographyProps,
}) => {
  const { t } = useTranslate('common');

  if (!value) return <Typography variant="body2">-</Typography>;

  return (
    <Stack direction="row" gap={0.8} alignItems="center" justifyContent="center" {...stackProps}>
      <Typography variant="body2" {...typographyProps}>
        {fThousandSeparator(value)}
      </Typography>
      <Typography variant="body2" {...typographyProps}>
        {currencyType || t('toman')}
      </Typography>
    </Stack>
  );
};
