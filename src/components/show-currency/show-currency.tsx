import type { FC } from 'react';
import type { ShowCurrencyProps } from './types';

import { Stack, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/number';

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
        {fThousandSeparator(value)}
      </Typography>
      <Typography variant="body2" {...typographyProps}>
        {!currencyType || currencyType === 'ریال' || currencyType === 'IRR'
          ? t('toman')
          : currencyType}
      </Typography>
    </Stack>
  );
};
