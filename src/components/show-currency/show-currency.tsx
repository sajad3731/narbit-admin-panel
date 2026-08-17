import type { FC } from 'react';
import type { ShowCurrencyProps } from './types';

import { Skeleton, Stack, Typography } from '@mui/material';

import { fThousandSeparator } from '@/utils/number';

import { useTranslate } from '@/locales';

export const ShowCurrency: FC<ShowCurrencyProps> = ({
  value,
  currencyType,
  stackProps,
  typographyProps,
  isLoading,
}) => {
  const { t } = useTranslate('common');

  if (value == null || value === undefined || value === '')
    return <Typography variant="body2">-</Typography>;

  return (
    <Stack
      direction="row"
      {...stackProps}
      sx={[
        {
          gap: 0.8,
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'nowrap',
        },
        ...(stackProps?.sx ? (Array.isArray(stackProps.sx) ? stackProps.sx : [stackProps.sx]) : []),
      ]}
    >
      <Typography variant="body2" sx={{ direction: 'rtl' }} {...typographyProps}>
        {isLoading ? <Skeleton variant="text" width={100} /> : fThousandSeparator(value)}
      </Typography>
      <Typography variant="body2" {...typographyProps}>
        {!currencyType || currencyType === 'ریال' || currencyType === 'IRR'
          ? t('toman')
          : currencyType}
      </Typography>
    </Stack>
  );
};
