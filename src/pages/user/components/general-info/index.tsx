import { type FC } from 'react';

import { Grid, Paper } from '@mui/material';

import { useTranslate } from '@/locales';

import { LoadingSection } from '@/components/loading-section';

import { useGeneralInfoContext } from './components/context';
import { ImageBox } from './components/image-box';
import { UserInfoCard } from './components/info-card';
import { DisableTwoFAModal } from './components/modals/2FA';
import { LegalInfo } from './components/modals/legal-info';
import { StatusModal } from './components/modals/status';
import { LevelModal } from './components/modals/verification-level';
import { UserStatusCard } from './components/status-card';

// ----------------------------------------------------------------------------

// * NOTE: THIS COMPONENT WRAPPED BY CONTEXT INSIDE IT'S PARENT

interface GeneralInfoProps {}

export const GeneralInfo: FC<GeneralInfoProps> = () => {
  const {
    user,
    userLoading,
    modals,
    setModals,
    showKycSection,
    userKycData,
    userKycDataLoading,
    legalInfo,
    legalInfoLoading,
  } = useGeneralInfoContext();

  const { t } = useTranslate();

  return (
    <>
      <Grid
        container
        spacing={3}
        sx={{
          position: 'relative',
        }}
      >
        <LoadingSection show={userLoading} />
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper sx={{ p: 3 }}>
            <UserInfoCard />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper sx={{ p: 3 }}>
            <UserStatusCard />
          </Paper>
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
        onClose={() => setModals({ modal: 'legalInfo', type: 'CLOSE' })}
        legalInfo={legalInfo}
        isLoading={legalInfoLoading}
      />
    </>
  );
};
