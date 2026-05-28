import type { FC } from 'react';
import type { ShowTomanProps } from './types';

import { Stack, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

export const ShowToman: FC<ShowTomanProps> = ({ value, stackProps }) => {
  const { t } = useTranslate('common');

  return (
    <Stack direction="row" gap={2} alignItems="center" justifyContent="center" {...stackProps}>
      <Typography variant="body2">{value ? fThousandSeparator(value) : '-'}</Typography>
      <Typography variant="body2">{t('toman')}</Typography>
    </Stack>
  );
};
