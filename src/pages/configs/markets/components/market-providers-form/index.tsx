import { type FC } from 'react';

import { Paper, Stack, Divider, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

export interface MarketProvidersFormProps {}

export const MarketProvidersForm: FC<MarketProvidersFormProps> = () => {
  const { t } = useTranslate('common');

  return (
    <Paper sx={{ px: 3, py: 4 }}>
      <Typography variant="body1" fontWeight="bold">
        {t('providers')}
      </Typography>
      <Stack direction="column" divider={<Divider flexItem />} />
    </Paper>
  );
};
