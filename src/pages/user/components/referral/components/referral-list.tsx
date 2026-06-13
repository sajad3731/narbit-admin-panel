import type { FC } from 'react';

import { Users } from 'lucide-react';

import { Chip, CircularProgress, Divider, Paper, Stack, useTheme } from '@mui/material';

import { VerticalItem } from 'src/components/vertical-item';
import { useSearchUserReferralConfigs } from 'src/domains/referral/hooks/useSearchUserReferralConfigs';
import { useTranslate } from 'src/locales';

interface ReferralItemProps {
  userId?: string;
}

export const ReferralList: FC<ReferralItemProps> = ({ userId }) => {
  const { t } = useTranslate();

  const theme = useTheme();

  const { data, isPending } = useSearchUserReferralConfigs(
    userId,
    {
      page: 1,
      page_size: 100,
    },
    {
      query: { enabled: Boolean(userId) },
    }
  );

  return (
    <Paper sx={{ p: 2 }}>
      <Stack
        divider={<Divider flexItem />}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          height: { md: 608 },
          overflow: 'auto',
        }}
      >
        {isPending && (
          <Stack
            sx={{
              width: '100%',
              height: '100%',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blue(2px)',
            }}
          >
            <CircularProgress size={32} />
          </Stack>
        )}
        {data?.items.map((item) => (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            key={item.id}
            spacing={2}
            sx={{
              width: '100%',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 2.25,
            }}
          >
            <Stack
              direction="column"
              sx={{
                alignItems: { xs: 'center', sm: 'start' },
                gap: 2,
              }}
            >
              <VerticalItem
                title={t('invitation-code')}
                text={item.code}
                badge={
                  item.isDefault && <Chip variant="soft" color="success" label={t('default')} />
                }
              />
              -
              <VerticalItem title={t('total-received-in-toman')} />
            </Stack>
            <Stack
              direction="column"
              sx={{
                alignItems: { xs: 'center', sm: 'start' },
                gap: 3,
              }}
            >
              <Stack
                direction="row"
                sx={{
                  columnGap: 0.8,
                }}
              >
                <Users strokeWidth={1} color={theme.palette.action.disabled} />
                {t('people-invited-', { count: item.count })}
              </Stack>
              <Stack
                direction="row"
                sx={{
                  gap: 3,
                }}
              >
                <VerticalItem title={t('user-share')} text={`${Number(item.percent)}%`} />
                <VerticalItem title={t('friend-share')} text={`${Number(item.referralFee)}%`} />
              </Stack>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
};
