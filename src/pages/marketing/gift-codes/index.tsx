import type { FC } from 'react';

import { useState } from 'react';

import { Box, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { GiftCodeType } from '@/api/generated/api';

import { FixedCodesTab } from './components/fixed-codes-tab';
import { UniqueCodesTab } from './components/unique-codes-tab';

/**
 * Gift codes — the credit an admin hands out to users, in two shapes: one
 * static code everybody redeems, or a batch of unique single-use codes. Both
 * are gift-code campaigns and come from the same search endpoint, filtered by
 * `giftCodeType`; they are listed side by side because they answer the same
 * question ("what is out there right now?"), but each has its own columns,
 * its own create endpoint and its own actions.
 */
const GiftCodesPage: FC = () => {
  const { t } = useTranslate('common');

  const [kind, setKind] = useState<GiftCodeType>(GiftCodeType.STATIC);

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <Typography variant="h4">{t('gift.title')}</Typography>
      <Box>
        <Tabs
          value={kind}
          variant="fullWidth"
          scrollButtons="auto"
          onChange={(_, value: GiftCodeType) => setKind(value)}
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          <Tab value={GiftCodeType.STATIC} label={t('gift.fixed-codes')} />
          <Tab value={GiftCodeType.UNIQUE} label={t('gift.unique-codes')} />
        </Tabs>
      </Box>
      <Paper>{kind === GiftCodeType.STATIC ? <FixedCodesTab /> : <UniqueCodesTab />}</Paper>
    </Stack>
  );
};

export default GiftCodesPage;
