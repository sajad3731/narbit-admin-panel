import type { FC } from 'react';

import { Grid, Paper, Stack, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { InviteList } from './components/invite-list';
import { ReferralList } from './components/referral-list';

const MOCK_INVITED_LIST = [
  {
    id: '1',
    phone: '09123456789',
    code: 'DFJDDKLM',
    amount: 555555,
    date: '1404/04/55 15:15',
  },
  {
    id: '2',
    phone: '09123456789',
    code: 'KHGHG',
    amount: 7869879,
    date: '1404/10/55 15:15',
  },
];

const MOCK_REFERRAL_LIST = [
  {
    id: '1',
    code: 'DFJDDKLM',
    amount: 555555,
    userShare: 80,
    friendShare: 20,
    isDefault: true,
    persons: 200,
  },
  {
    id: '1',
    code: 'KJBKHGKK',
    amount: 23235235,
    userShare: 50,
    friendShare: 50,
    isDefault: false,
    persons: 1000,
  },
];

export const Referral: FC = () => {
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
        <InviteList data={MOCK_INVITED_LIST} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Typography variant="h5" mb={2}>
          {t('invitation-codes')}
        </Typography>
        <ReferralList data={MOCK_REFERRAL_LIST} />
      </Grid>
    </Grid>
  );
};
