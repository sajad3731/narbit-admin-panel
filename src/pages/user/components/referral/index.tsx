import type { FC } from 'react';

import { Grid, Paper, Skeleton, Stack, Typography } from '@mui/material';

import { useUserReferrals } from '@/domains/referral/hooks/useSearchUserReferrals';
import { useTranslate } from '@/locales';

import { InviteList } from './components/invite-list';
import { InviteesFilter } from './components/invitees-filter';
import { ReferralList } from './components/referral-list';

interface ReferralProps {
  id?: string;
}

export const Referral: FC<ReferralProps> = ({ id }) => {
  const { t } = useTranslate();

  const { data, isPending } = useUserReferrals(id!);

  return (
    <Grid container spacing={5}>
      <Grid size={{ xs: 12 }}>
        <Paper sx={{ p: 3.7 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{
              alignItems: { xs: 'center', sm: '' },
              gap: 5,
            }}
          >
            <Stack
              direction="column"
              sx={{
                columnGap: 0.5,
                alignItems: { xs: 'center', sm: 'start' },
              }}
            >
              <Typography variant="caption">{t('number-of-invitees')}</Typography>
              {isPending ? (
                <Skeleton variant="text" />
              ) : (
                <Typography variant="subtitle1">{`${data?.total} ${t('person')}`}</Typography>
              )}
            </Stack>
            <Stack
              direction="column"
              sx={{
                columnGap: 0.5,
                alignItems: { xs: 'center', sm: 'start' },
              }}
            >
              <Typography variant="caption">{t('total-reward-received')}</Typography>
              <Typography variant="subtitle1">{t('unknown')}</Typography>
            </Stack>
            <Stack
              direction="column"
              sx={{
                columnGap: 0.5,
                alignItems: { xs: 'center', sm: 'start' },
              }}
            >
              <Typography variant="caption">{t('referral-level')}</Typography>
              <Typography variant="subtitle1">{t('unknown')}</Typography>
              {/* <Typography variant="subtitle1">5 {t('level')}</Typography> */}
            </Stack>
          </Stack>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Typography
          variant="h5"
          sx={{
            mb: 2,
          }}
        >
          {t('invited-people')}
        </Typography>
        <InviteesFilter />
        <InviteList userId={id} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Typography
          variant="h5"
          sx={{
            mb: 2,
          }}
        >
          {t('invitation-codes')}
        </Typography>
        <ReferralList userId={id} />
      </Grid>
    </Grid>
  );
};
