import { type FC } from 'react';

import { Grid, Paper } from '@mui/material';

import { LoadingSection } from '@/components/loading-section';

import { useGeneralInfoContext } from './components/context';
import { UserInfoCard } from './components/info-card';
import { DisableTwoFAModal } from './components/modals/2FA';
import { LegalInfo } from './components/modals/legal-info';
import { StatusModal } from './components/modals/status';
import { LevelModal } from './components/modals/verification-level';
import { UserStatusCard } from './components/status-card';
import { VerificationImages } from './components/verification-images';

// ----------------------------------------------------------------------------

// * NOTE: THIS COMPONENT WRAPPED BY CONTEXT INSIDE IT'S PARENT

interface GeneralInfoProps {}

export const GeneralInfo: FC<GeneralInfoProps> = () => {
  const { user, userLoading, modals, setModals, legalInfo, legalInfoLoading } =
    useGeneralInfoContext();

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
        <Grid size={12}>
          <VerificationImages />
        </Grid>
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
