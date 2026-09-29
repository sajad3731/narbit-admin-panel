import type { FC } from 'react';
import type { ShowCurrencyProps } from './types';

import { Skeleton, Stack, Typography } from '@mui/material';

import {
  fThousandSeparator,
  isTomanDisplayCurrency,
  normalizeAndTrimDecimal,
  toPersianDigits,
} from '@/utils/number';

import { useTranslate } from '@/locales';

export const ShowCurrency: FC<ShowCurrencyProps> = ({
  value,
  currencyType,
  stackProps,
  typographyProps,
  isLoading,
  persianDigits = false,
}) => {
  const { t } = useTranslate('common');

  // Only genuinely absent values become a dash. A zero the backend actually sent
  // is a real figure — "no fee" and "unknown fee" must not look the same on a
  // financial dashboard, and `!value` collapsed 0 and "0" into the dash too.
  if (value == null || value === undefined || value === '')
    return <Typography variant="body2">-</Typography>;

  // Rial and toman are shown in whole units only. A figure passed without a
  // currency is taken to be the platform default, IRR, so it gets the same cut.
  const isToman = isTomanDisplayCurrency(currencyType);
  const amount = fThousandSeparator(
    isToman ? normalizeAndTrimDecimal(value, { mode: 'integer' }) : value
  );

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
        {isLoading ? (
          <Skeleton variant="text" width={100} />
        ) : persianDigits ? (
          toPersianDigits(amount ?? '')
        ) : (
          amount
        )}
      </Typography>
      <Typography variant="body2" {...typographyProps}>
        {isToman ? t('toman') : currencyType}
      </Typography>
    </Stack>
  );
};
