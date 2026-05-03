import type { MappedUser } from 'src/domains/user/mappers/user.mapper';

import dayjs from 'dayjs';
import jalaliday from 'jalaliday';
import { Image } from 'lucide-react';
import { type FC, useReducer } from 'react';
import { varAlpha } from 'minimal-shared/utils';

import { Grid, Chip, Paper, Stack, Button, Divider, Tooltip, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { EmailVerification } from 'src/components/email-verification';

import { LevelModal } from './components/level-modal';
import { StatusModal } from './components/status-modal';
import { DisableTwoFAModal } from './components/disable-twoFA-modal';

// ----------------------------------------------------------------------------

dayjs.extend(jalaliday);

// ----------------------------------------------------------------------------

interface ImageBoxProps {
  title: string;
  src?: string;
  verificationState?: 'verified' | 'rejected' | null;
}

const ImageBox: FC<ImageBoxProps> = ({ title, src, verificationState }) => {
  const { t } = useTranslate();

  return (
    <>
      <Stack sx={{ mb: 1 }} direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="body1" fontWeight="bold">
          {title}
        </Typography>
        {verificationState === 'verified' && (
          <Chip variant="soft" color="success" label={`${t('email-verification.verified')}`} />
        )}
        {verificationState === 'rejected' && (
          <Chip
            variant="soft"
            color="error"
            label={`${t('email-verification.rejected')}: علت رد`}
          />
        )}
      </Stack>
      <Paper
        sx={{ backgroundColor: ({ palette }) => varAlpha(palette.background.neutralChannel, 0.4) }}
      >
        <Stack
          direction="column"
          rowGap={1}
          alignItems="center"
          justifyContent="center"
          height={186}
          overflow="hidden"
        >
          {src ? (
            <img
              src={src}
              style={{
                width: '100%',
                height: '100%',
              }}
            />
          ) : (
            <>
              <Image style={{ opacity: '0.5' }} />
              <Typography sx={{ opacity: '0.5' }} variant="caption" fontWeight="bold">
                {t('placeholders.no-image')}
              </Typography>
            </>
          )}
        </Stack>
      </Paper>
    </>
  );
};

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
  user?: MappedUser;
}

export const GeneralInfo: FC<GeneralInfoProps> = ({ user }) => {
  const [modals, setModals] = useReducer(modalReducer, initialState);
  const { t } = useTranslate();

  const userInfoRender = () => (
    <Stack direction="column" divider={<Divider />} spacing={1.1}>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('full-name')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {user?.fullName || '-'}
        </Typography>
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('phone-number')}</Typography>
        <Typography variant="body1" fontWeight="bold" sx={{ direction: 'rtl', textAlign: 'left' }}>
          {user?.mobile.replace('+98', '0') || '-'}
        </Typography>
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('national-code')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {user?.nationalCode || '-'}
        </Typography>
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('birth-date')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {(user?.birthdate && dayjs(user.birthdate).calendar('jalali').format('YYYY/MM/DD')) ||
            '-'}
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
        <Button
          variant="soft"
          color="info"
          onClick={() => setModals({ modal: 'level', type: 'OPEN' })}
        >
          {t('change-level')}
        </Button>
      </Stack>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('status')}</Typography>
          <Typography variant="body1" fontWeight="bold">
            {t(`user-status.${user?.status.toLocaleLowerCase()}`)}
          </Typography>
        </Stack>
        <Button
          variant="soft"
          color="info"
          onClick={() => setModals({ modal: 'status', type: 'OPEN' })}
        >
          {t('change-status')}
        </Button>
      </Stack>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('2fa')}</Typography>
          <Typography variant="body1" fontWeight="bold">
            {t(`user-status.${user?.twoFactor?.toLocaleLowerCase()}`)}
          </Typography>
        </Stack>
        {user?.twoFactor === 'ACTIVE' && (
          <Button
            variant="soft"
            color="error"
            onClick={() => setModals({ modal: 'twoFA', type: 'OPEN' })}
          >
            {t('deactivation')}
          </Button>
        )}
      </Stack>
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption">{t('30day-trading-volume')}</Typography>
        <Typography variant="body1" fontWeight="bold">
          {t('unknown')}
        </Typography>
      </Stack>
      <Stack direction="row" gap={1.6}>
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('postal-code')}</Typography>
          <Typography variant="body1" fontWeight="bold">
            {user?.postalCode || '-'}
          </Typography>
        </Stack>
        <Stack direction="column" rowGap={0.5}>
          <Typography variant="caption">{t('address')}</Typography>
          <Tooltip title={user?.address || '-'}>
            <Typography
              variant="body1"
              fontWeight="bold"
              noWrap
              maxWidth={600}
              textOverflow="ellipsis"
            >
              {user?.address || '-'}
            </Typography>
          </Tooltip>
        </Stack>
      </Stack>
    </Stack>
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
        {/* <Grid size={12}>
          <Paper sx={{ p: 3 }}>
            <Grid container spacing={5}>
              <Grid size={{ xs: 12, lg: 6 }}>
                <ImageBox title={t('national-card-image')} />
              </Grid>
              <Grid size={{ xs: 12, lg: 6 }}>
                <ImageBox title={t('commitment-image')} />
              </Grid>
              <Grid size={{ xs: 12, lg: 6 }}>
                <ImageBox title={t('commitment-image')} />
              </Grid>
            </Grid>
          </Paper>
        </Grid> */}
      </Grid>
      <StatusModal
        open={Boolean(user?.id && modals.status)}
        onClose={() => setModals({ modal: 'status', type: 'CLOSE' })}
        userStatus={user?.status}
        userId={user!.id}
      />
      <LevelModal
        open={Boolean(user?.id && modals.level)}
        onClose={() => setModals({ modal: 'level', type: 'CLOSE' })}
        userLevel={user?.level}
        userId={user!.id}
      />
      <DisableTwoFAModal
        open={Boolean(user?.id && modals.twoFA && user?.twoFactor === 'ACTIVE')}
        onClose={() => setModals({ modal: 'twoFA', type: 'CLOSE' })}
        userId={user!.id}
      />
    </>
  );
};
