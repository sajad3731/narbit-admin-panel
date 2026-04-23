import type { MappedUser } from 'src/domains/users/mappers/user.mapper';

import { Image } from 'lucide-react';
import { type FC, useReducer, type MouseEventHandler } from 'react';

import { Grid, Chip, Paper, Stack, Divider, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { UploadBox } from 'src/components/upload';
import { EmailVerification } from 'src/components/email-verification';

import { LevelModal } from './components/level-modal';
// import { TwoFAModal } from './components/twoFA-modal';
// import { StatusModal } from './components/status-modal';

// ----------------------------------------------------------------------------

type ModalType = 'level' | 'twoFA' | 'status';

type ModalState = {
  [K in ModalType]: boolean;
};

type ModalAction =
  | { type: 'OPEN'; modal: ModalType }
  | { type: 'CLOSE'; modal: ModalType }
  | { type: 'CLOSE_ALL' };

const initialState: ModalState = {
  level: false,
  twoFA: false,
  status: false,
};

function modalReducer(state: ModalState, action: ModalAction): ModalState {
  switch (action.type) {
    case 'OPEN':
      return { ...state, [action.modal]: true };
    case 'CLOSE':
      return { ...state, [action.modal]: false };
    case 'CLOSE_ALL':
      return initialState;
    default:
      return state;
  }
}

// ----------------------------------------------------------------------------

interface GeneralInfoProps {
  user: MappedUser | undefined;
}

export const GeneralInfo: FC<GeneralInfoProps> = ({ user }) => {
  const [modals, setModals] = useReducer(modalReducer, initialState);
  const { t } = useTranslate();

  // const { updateUserKyc } = useUpdateUserKycLevel();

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
          onClick={() => setModals({ modal: 'level', type: 'OPEN' })}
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
          label={t(
            user?.status === 'ACTIVE'
              ? 'deactivation'
              : user?.status === 'INACTIVE'
                ? 'activation'
                : '-'
          )}
          clickable
          component="div"
          onClick={() => setModals({ modal: 'status', type: 'OPEN' })}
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
          color={user?.twoFactor === 'ACTIVE' ? 'info' : 'error'}
          label={t(user?.status === 'ACTIVE' ? 'deactivation' : 'activation')}
          clickable
          component="div"
          onClick={() => setModals({ modal: 'twoFA', type: 'OPEN' })}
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

  const uploadBtn = ({ onClick }: { onClick?: MouseEventHandler<HTMLDivElement> }) => (
    <UploadBox
      sx={{ width: '100%', height: 186, border: 'none' }}
      placeholder={
        <Stack direction="column" rowGap={1} alignItems="center" justifyContent="center">
          <Image />
          <Typography variant="caption">{t('placeholders.no-image')}</Typography>
        </Stack>
      }
    />
  );

  const userImages = () => (
    <Grid container spacing={5}>
      <Grid size={{ xs: 12, lg: 6 }}>
        <Stack sx={{ mb: 1 }} direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="body1" fontWeight="bold">
            {t('national-card-image')}
          </Typography>
          <Chip variant="soft" color="success" label={`${t('email-verification.verified')}`} />
        </Stack>
        {uploadBtn({
          onClick: () => {},
        })}
      </Grid>
      <Grid size={{ xs: 12, lg: 6 }}>
        <Stack sx={{ mb: 1 }} direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="body1" fontWeight="bold">
            {t('selfie-image')}
          </Typography>
          <Chip
            variant="soft"
            color="error"
            label={`${t('email-verification.rejected')}: علت رد`}
          />
        </Stack>
        {uploadBtn({ onClick: () => {} })}
      </Grid>
      <Grid size={{ xs: 12, lg: 6 }}>
        <Stack sx={{ mb: 1 }} direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="body1" fontWeight="bold">
            {t('commitment-image')}
          </Typography>
          {/* <Chip variant="soft" color="info" label={t('email-verification.verified')} /> */}
        </Stack>
        {uploadBtn({ onClick: () => {} })}
      </Grid>
    </Grid>
  );

  return (
    <>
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
      {/* <StatusModal
        open={modals.status}
        onClose={() => setModals({ modal: 'status', type: 'CLOSE' })}
        userStatus="ACTIVE"
      /> */}
      <LevelModal
        open={modals.level}
        onClose={() => setModals({ modal: 'level', type: 'CLOSE' })}
        userLevel={user?.level}
      />
      {/* <TwoFAModal
        open={modals.twoFA}
        onClose={() => setModals({ modal: 'twoFA', type: 'CLOSE' })}
        userStatus="ACTIVE"
      /> */}
    </>
  );
};
