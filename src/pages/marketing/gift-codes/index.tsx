import type { FC } from 'react';

import { useState } from 'react';

import { Box, Button, IconButton, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { GiftCodeType } from '@/api/generated/api';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { CirclePlus, Info } from 'lucide-react';
import { FixedCodesTab } from './components/fixed-codes-tab';
import { CreateGiftCodeModal } from './components/modals/create-gift-code-modal';
import { ExplanationModal } from './components/modals/explanation-modal';
import { UniqueCodesTab } from './components/unique-codes-tab';

/**
 * Gift codes — the credit an admin hands out to users, in two shapes: one
 * static code everybody redeems, or a batch of unique single-use codes. Both
 * are gift-code campaigns and come from the same search endpoint, filtered by
 * `gift_code_type`; they are listed side by side because they answer the same
 * question ("what is out there right now?"), but each has its own columns,
 * its own create endpoint and its own actions.
 */
const GiftCodesPage: FC = () => {
  const [createOpen, setCreateOpen] = useState(false);
  const [kind, setKind] = useState<GiftCodeType>(GiftCodeType.STATIC);
  const [explanationOpen, setExplanationOpen] = useState(false);

  const { t } = useTranslate('common');

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        spacing={1}
      >
        <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1}>
          <Typography variant="h4">{t('gift.title')}</Typography>
          <IconButton
            onClick={() => {
              setExplanationOpen(true);
            }}
          >
            <Info />
          </IconButton>
        </Stack>
        <Can
          perm={
            kind === GiftCodeType.STATIC
              ? PERM.marketingCreateStaticGiftCodeCampaign
              : PERM.marketingCreateUniqueGiftCodeCampaign
          }
        >
          <Button
            size="large"
            variant="contained"
            startIcon={<CirclePlus size={18} />}
            onClick={() => setCreateOpen(true)}
          >
            {t('gift.new-code')}
          </Button>
        </Can>
      </Stack>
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
      <ExplanationModal
        open={explanationOpen}
        onClose={() => {
          setExplanationOpen(false);
        }}
      />
      <CreateGiftCodeModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultKind={kind}
      />
    </Stack>
  );
};

export default GiftCodesPage;
