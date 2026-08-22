import type { FC } from 'react';

import { useState } from 'react';

import { Box, Button, Grid, IconButton, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { GiftCodeType } from '@/api/generated/api';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { CirclePlus, Grid2X2, Info } from 'lucide-react';
import { FixedCodesTab } from './components/fixed-codes-tab';
import { CreateGiftCodeModal } from './components/modals/create-gift-code-modal';
import { ExplanationModal } from './components/modals/explanation-modal';
import { UniqueCodesTab } from './components/unique-codes-tab';

const USERS_TEMPLATE_URL = '/assets/templates/user-template.csv';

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

  // The template lives in `public/`, so the browser fetches it straight from
  // the static server — no request to the API, nothing to build client-side.
  const handleDownloadTemplate = () => {
    const link = document.createElement('a');
    link.href = USERS_TEMPLATE_URL;
    link.download = 'user-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <Grid container sx={{ alignItems: 'center' }} spacing={1}>
        <Grid size={{ xs: 12, sm: 4, md: 'auto' }}>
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
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 'auto' }} sx={{ marginInlineStart: { md: 'auto' } }}>
          <Button
            variant="outlined"
            startIcon={<Grid2X2 size={18} />}
            onClick={handleDownloadTemplate}
            fullWidth
          >
            {t('download-excel-file')}
          </Button>
        </Grid>
        <Grid size={{ xs: 6, sm: 4, md: 'auto' }}>
          <Can
            perm={
              kind === GiftCodeType.STATIC
                ? PERM.marketingCreateStaticGiftCodeCampaign
                : PERM.marketingCreateUniqueGiftCodeCampaign
            }
          >
            <Button
              variant="contained"
              startIcon={<CirclePlus size={18} />}
              onClick={() => setCreateOpen(true)}
              fullWidth
            >
              {t('gift.new-code')}
            </Button>
          </Can>
        </Grid>
      </Grid>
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
