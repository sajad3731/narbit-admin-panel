import type { FC } from 'react';

import { Divider, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { ShowCurrency } from '@/components/show-currency';

// ----------------------------------------------------------------------

interface BalancePreviewProps {
  current?: string | null;
  after?: string | null;
  unit: string;
}

/** The pair's balance now, and once the movement is recorded. */
export const BalancePreview: FC<BalancePreviewProps> = ({ current, after, unit }) => {
  const { t } = useTranslate('common');

  const line = (label: string, value?: string | null) => (
    <Stack direction="row" sx={{ gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography variant="caption">{label}</Typography>
      <ShowCurrency value={value} currencyType={unit} typographyProps={{ variant: 'caption' }} />
    </Stack>
  );

  return (
    <Stack
      divider={<Divider flexItem />}
      sx={{ gap: 2, p: 2, borderRadius: 1, bgcolor: 'background.neutral' }}
    >
      {line(t('inventory.current-balance'), current)}
      {line(t('inventory.after-record'), after)}
    </Stack>
  );
};
