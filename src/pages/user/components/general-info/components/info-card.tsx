import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { EmailVerification } from '@/components/email-verification';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';
import { Button, Divider, Stack, Typography } from '@mui/material';
import type { FC } from 'react';
import { useGeneralInfoContext } from './context';

interface UserInfoCardProps {}

export const UserInfoCard: FC<UserInfoCardProps> = () => {
  const { user, setModals } = useGeneralInfoContext();

  const { t } = useTranslate();

  return (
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
          <Can perm={PERM.userGetLegalIdentityDetail}>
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
};
