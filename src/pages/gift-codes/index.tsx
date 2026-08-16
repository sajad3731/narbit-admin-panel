import type { FC } from 'react';

import { useState } from 'react';

import { Box, Paper, Stack, Tab, Tabs, Typography, useMediaQuery, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { GiftCodeKind } from '@/types/gift-code.types';

import { FixedCodesTab } from './components/fixed-codes-tab';
import { UniqueCodesTab } from './components/unique-codes-tab';

/**
 * Gift codes — the credit an admin hands out to users, in two shapes: one fixed
 * code everybody redeems, or a batch of unique single-use codes. The two are
 * listed side by side because they answer the same question ("what is out
 * there right now?"), but each has its own columns and its own actions.
 */
const GiftCodesPage: FC = () => {
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [kind, setKind] = useState<GiftCodeKind>(GiftCodeKind.FIXED);

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <Typography variant="h4">{t('gift.title')}</Typography>
      <Box>
        <Tabs
          value={kind}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons="auto"
          onChange={(_, value: GiftCodeKind) => setKind(value)}
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          <Tab value={GiftCodeKind.FIXED} label={t('gift.fixed-codes')} />
          <Tab value={GiftCodeKind.UNIQUE} label={t('gift.unique-codes')} />
        </Tabs>
      </Box>
      <Paper>{kind === GiftCodeKind.FIXED ? <FixedCodesTab /> : <UniqueCodesTab />}</Paper>
    </Stack>
  );
};

export default GiftCodesPage;
