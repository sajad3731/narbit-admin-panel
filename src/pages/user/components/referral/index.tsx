import type { FC } from 'react';

import { Grid, Paper, Stack, Typography } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { InviteList } from './components/invite-list';
import { ReferralList } from './components/referral-list';

export const Referral: FC = () => {
  const { id: userId } = useParams();
  const { t } = useTranslate();

  return (
    <Grid container spacing={5}>
      <Grid size={{ xs: 12 }}>
        <Paper sx={{ p: 3.7 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'center', sm: '' }}
            gap={5}
          >
            <Stack direction="column" columnGap={0.5} alignItems={{ xs: 'center', sm: 'start' }}>
              <Typography variant="caption">{t('number-of-invitees')}</Typography>
              <Typography variant="subtitle1">22 {t('person')}</Typography>
            </Stack>
            <Stack direction="column" columnGap={0.5} alignItems={{ xs: 'center', sm: 'start' }}>
              <Typography variant="caption">{t('total-reward-received')}</Typography>
              <Typography variant="subtitle1">{`${fThousandSeparator(2222222)} ${t('toman')}`}</Typography>
            </Stack>
            <Stack direction="column" columnGap={0.5} alignItems={{ xs: 'center', sm: 'start' }}>
              <Typography variant="caption">{t('referral-level')}</Typography>
              <Typography variant="subtitle1">5 {t('level')}</Typography>
            </Stack>
          </Stack>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Typography variant="h5" mb={2}>
          {t('invited-people')}
        </Typography>
        <InviteList userId={userId} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Typography variant="h5" mb={2}>
          {t('invitation-codes')}
        </Typography>
        <ReferralList userId={userId} />
      </Grid>
    </Grid>
  );
};
