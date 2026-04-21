import type { MappedUser } from 'src/domains/users/mappers/user.mapper';

import { type FC } from 'react';

import { Grid, Chip, Paper, Stack, Divider, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { UploadBox } from 'src/components/upload';
import { EmailVerification } from 'src/components/email-verification';

interface GeneralInfoProps {
  user: MappedUser | undefined;
}

export const GeneralInfo: FC<GeneralInfoProps> = ({ user }) => {
  const { t } = useTranslate();

  const userInfoRender = () => (
    <Stack direction="column" divider={<Divider />} spacing={1.1}>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('full-name')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {user?.fullName}
        </Typography>
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('phone-number')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {user?.mobile}
        </Typography>
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('national-code')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {user?.nationalCode}
        </Typography>
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('birth-date')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {user?.birthdate}
        </Typography>
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('email')}</Typography>
        {user && (
          <EmailVerification
            {...user}
            typographyProps={{
              variant: 'body1',
              fontWeight: 'bold',
            }}
          />
        )}
      </Stack>
    </Stack>
  );

  const userStatusRender = () => (
    <Stack direction="column" divider={<Divider />} spacing={1.1}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('user-level')}</Typography>
          <Typography variant="body1" fontWeight="bold">
            {t(`kyc-level.${user?.level.toLocaleLowerCase()}`)}
          </Typography>
        </Stack>
        <Chip
          variant="soft"
          color="info"
          label={t('change-level')}
          clickable
          component="div"
          onClick={() => {}}
        />
      </Stack>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('status')}</Typography>
          <Typography variant="body1" fontWeight="bold">
            {t(`user-status.${user?.status.toLocaleLowerCase()}`)}
          </Typography>
        </Stack>
        <Chip
          variant="soft"
          color={
            user?.status === 'ACTIVE' ? 'info' : user?.status === 'INACTIVE' ? 'warning' : 'error'
          }
          label={t('deactivation')}
          clickable
          component="div"
          onClick={() => {}}
        />
      </Stack>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('2fa')}</Typography>
          <Typography variant="body1" fontWeight="bold">
            {t(`user-status.${user?.twoFactor?.toLocaleLowerCase()}`)}
          </Typography>
        </Stack>
        <Chip
          variant="soft"
          color="info"
          label={t('deactivation')}
          clickable
          component="div"
          onClick={() => {}}
        />
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('30day-trading-volume')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {user?.birthdate}
        </Typography>
      </Stack>
      <Stack direction="row" gap={1.6}>
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('postal-code')}</Typography>
          <Typography variant="body1" fontWeight="bold">
            {user?.postalCode}
          </Typography>
        </Stack>
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('address')}</Typography>
          <Typography variant="body1" fontWeight="bold">
            {user?.address}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );

  // const uploadImageBox = () => <></>;

  const userImages = () => (
    <Grid container spacing={5}>
      <Grid size={{ xs: 12, lg: 6 }}>
        <Typography variant="body1" fontWeight="bold">
          {t('national-card-image')}
        </Typography>
        <UploadBox sx={{ width: '100%', height: 186 }} />
      </Grid>
      <Grid size={{ xs: 12, lg: 6 }}>
        <Typography>{t('selfie-image')}</Typography>
        <UploadBox sx={{ width: '100%', height: 186 }} />
      </Grid>
      <Grid size={{ xs: 12, lg: 6 }}>
        <Typography>{t('commitment-image')}</Typography>
        <UploadBox sx={{ width: '100%', height: 186 }} />
      </Grid>
    </Grid>
  );

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, lg: 4 }}>
        <Paper sx={{ p: 3 }}>{userInfoRender()}</Paper>
      </Grid>
      <Grid size={{ xs: 12, lg: 8 }}>
        <Paper sx={{ p: 3 }}>{userStatusRender()}</Paper>
      </Grid>
      <Grid size={12}>
        <Paper sx={{ p: 3 }}>{userImages()}</Paper>
      </Grid>
    </Grid>
  );
};
