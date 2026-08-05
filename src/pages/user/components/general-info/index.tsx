import type { MappedUser } from '@/domains/user/mappers/user.mapper';

import { type FC } from 'react';

import { Button, Divider, Grid, Paper, Stack, Tooltip, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { UserActivationStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { EmailVerification } from '@/components/email-verification';
import { LoadingSection } from '@/components/loading-section';
import { TChip } from '@/components/translated-chip';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { ImageBox } from './components/image-box';
import { DisableTwoFAModal } from './components/modals/disable-twoFA-modal';
import { LegalInfo } from './components/modals/legal-info-modal';
import { LevelModal } from './components/modals/level-modal';
import { StatusModal } from './components/modals/status-modal';
import { useManageGeneralInfoStates } from './use-general-info-states';

// ----------------------------------------------------------------------------

interface GeneralInfoProps {
  user?: MappedUser;
  isLoading?: boolean;
}

export const GeneralInfo: FC<GeneralInfoProps> = ({ user, isLoading }) => {
  const {
    modals,
    setModals,
    showKycSection,
    userKycData,
    userKycDataLoading,
    legalInfo,
    legalInfoLoading,
  } = useManageGeneralInfoStates({ user });

  const { t } = useTranslate();

  const userInfoRender = () => (
    <Stack direction="column" divider={<Divider />} spacing={1.1}>
      {user?.level === 'LEGAL' && (
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Stack
            direction="column"
            sx={{
              rowGap: 0.5,
            }}
          >
            <Typography variant="caption">{t('user-level')}</Typography>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 'bold',
              }}
            >
              {t(`kyc-level.${user?.level}`)}
            </Typography>
          </Stack>
          <Can perm={PERM.userUpdateUserKycLevel}>
            <Button
              variant="soft"
              color="info"
              onClick={() => setModals({ modal: 'legalInfo', type: 'OPEN' })}
            >
              {t('organization-information')}
            </Button>
          </Can>
        </Stack>
      )}
      <Stack
        direction="column"
        sx={{
          rowGap: 0.5,
        }}
      >
        <Typography variant="caption">{t('full-name')}</Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: 'bold',
          }}
        >
          {user?.fullName}
        </Typography>
      </Stack>
      <Stack
        direction="column"
        sx={{
          rowGap: 0.5,
        }}
      >
        <Typography variant="caption">{t('phone-number')}</Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: 'bold',
            direction: 'rtl',
            textAlign: 'left',
          }}
        >
          {user?.phone}
        </Typography>
      </Stack>
      <Stack
        direction="column"
        sx={{
          rowGap: 0.5,
        }}
      >
        <Typography variant="caption">{t('national-code')}</Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: 'bold',
          }}
        >
          {user?.nationalCode || '-'}
        </Typography>
      </Stack>
      <Stack
        direction="column"
        sx={{
          rowGap: 0.5,
        }}
      >
        <Typography variant="caption">{t('birth-date')}</Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: 'bold',
          }}
        >
          {toJalali(user?.birthdate)}
        </Typography>
      </Stack>
      <Stack
        direction="column"
        sx={{
          rowGap: 0.5,
        }}
      >
        <Typography variant="caption">{t('email')}</Typography>
        {user && (
          <EmailVerification
            {...user}
            typographyProps={{
              variant: 'body1',
              sx: { fontWeight: 'bold' },
            }}
          />
        )}
      </Stack>
    </Stack>
  );

  const userStatusRender = () => (
    <Stack direction="column" divider={<Divider />} spacing={1.1}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack
          direction="column"
          sx={{
            rowGap: 0.5,
          }}
        >
          <Typography variant="caption">{t('user-level')}</Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: 'bold',
            }}
          >
            {t(`kyc-level.${user?.level}`)}
          </Typography>
        </Stack>
        <Can perm={PERM.userUpdateUserKycLevel}>
          <Button
            variant="soft"
            color="info"
            onClick={() => setModals({ modal: 'level', type: 'OPEN' })}
          >
            {t('change-level')}
          </Button>
        </Can>
      </Stack>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack
          direction="column"
          sx={{
            rowGap: 0.5,
          }}
        >
          <Typography variant="caption">{t('status')}</Typography>
          {user?.status && <TChip {...UserActivationStatusChipMapper[user?.status]} />}
        </Stack>
        <Can perm={PERM.userUpdateUserStatus}>
          <Button
            variant="soft"
            color="info"
            onClick={() => setModals({ modal: 'status', type: 'OPEN' })}
          >
            {t('change-status')}
          </Button>
        </Can>
      </Stack>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack
          direction="column"
          sx={{
            rowGap: 0.5,
          }}
        >
          <Typography variant="caption">{t('2fa')}</Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: 'bold',
            }}
          >
            {t(`user-status.${user?.twoFactor}`)}
          </Typography>
        </Stack>
        {user?.twoFactor === 'ACTIVE' && (
          <Can perm={PERM.userDisableTwoFactor}>
            <Button
              variant="soft"
              color="error"
              onClick={() => setModals({ modal: 'twoFA', type: 'OPEN' })}
            >
              {t('deactivation')}
            </Button>
          </Can>
        )}
      </Stack>
      <Stack
        direction="column"
        sx={{
          rowGap: 0.5,
        }}
      >
        <Typography variant="caption">{t('30day-trading-volume')}</Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: 'bold',
          }}
        >
          {t('unknown')}
        </Typography>
      </Stack>
      <Stack
        direction="row"
        sx={{
          gap: 1.6,
        }}
      >
        <Stack
          direction="column"
          sx={{
            rowGap: 0.5,
          }}
        >
          <Typography variant="caption">{t('postal-code')}</Typography>
          <Typography
            variant="body1"
            sx={{
              fontWeight: 'bold',
            }}
          >
            {user?.postalCode || '-'}
          </Typography>
        </Stack>
        <Stack
          direction="column"
          sx={{
            rowGap: 0.5,
          }}
        >
          <Typography variant="caption">{t('address')}</Typography>
          <Tooltip title={user?.address || '-'}>
            <Typography
              variant="body1"
              noWrap
              sx={{
                fontWeight: 'bold',
                maxWidth: { xs: 200, sm: 400, md: 600 },
                textOverflow: 'ellipsis',
              }}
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
      <Grid
        container
        spacing={3}
        sx={{
          position: 'relative',
        }}
      >
        <LoadingSection show={isLoading} />
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper sx={{ p: 3 }}>{userInfoRender()}</Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 3 }}>{userStatusRender()}</Paper>
        </Grid>
        {showKycSection ? (
          <Grid size={12}>
            <Paper sx={{ p: 3, position: 'relative' }}>
              <LoadingSection
                show={userKycDataLoading}
                stackProps={{
                  sx: {
                    minHeight: 300,
                  },
                }}
              />
              <Grid container spacing={5}>
                <Grid size={{ xs: 12, lg: 6 }}>
                  <ImageBox
                    title={t('national-card-image')}
                    src={userKycData?.national_card_file?.url}
                    verificationState={userKycData?.national_card_assess_type}
                    rejectReason={userKycData?.national_card_rejection_reason_type}
                  />
                </Grid>
                <Grid size={{ xs: 12, lg: 6 }}>
                  <ImageBox
                    title={t('commitment-image')}
                    src={userKycData?.consent_document_file?.url}
                    verificationState={userKycData?.consent_document_assess_type}
                    rejectReason={userKycData?.consent_document_rejection_reason_type}
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        ) : null}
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
      <LegalInfo
        open={modals.legalInfo}
        onClose={() => setModals({ modal: 'level', type: 'CLOSE' })}
        legalInfo={legalInfo}
        isLoading={legalInfoLoading}
      />
    </>
  );
};
