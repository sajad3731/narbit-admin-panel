import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { TChip } from '@/components/translated-chip';
import { KycFlowTypeChipMapper, UserActivationStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';
import { Button, Divider, Stack, Tooltip, Typography } from '@mui/material';
import type { FC } from 'react';
import { useGeneralInfoContext } from './context';

interface UserStatusCardProps {}

export const UserStatusCard: FC<UserStatusCardProps> = () => {
  const { user, setModals } = useGeneralInfoContext();

  const { t } = useTranslate();

  return (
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
          <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1}>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 'bold',
              }}
            >
              {t(`kyc-level.${user?.level}`)}
            </Typography>
            {user?.level === 'TWO' && user?.kyc_flow_type && (
              <TChip {...KycFlowTypeChipMapper[user.kyc_flow_type]} />
            )}
          </Stack>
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
};
