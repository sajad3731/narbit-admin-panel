import type { FC } from 'react';

import { Users } from 'lucide-react';

import { Chip, CircularProgress, Divider, Paper, Stack, Typography, useTheme } from '@mui/material';

import { useSearchUserReferralConfigs } from 'src/domains/referral/hooks/useSearchUserReferralConfigs';
import { useTranslate } from 'src/locales';

const verticalItem = (title?: string | null, text?: string | null, badge?: any) => (
  <Stack direction="column" alignItems={{ xs: 'center', sm: 'start' }} rowGap={0.5}>
    <Typography variant="caption" color="text.secondary">
      {title}
    </Typography>
    {badge ? (
      <Stack direction="row" alignItems="center" columnGap={1}>
        <Typography variant="body1" fontWeight={600}>
          {text}
        </Typography>
        {badge}
      </Stack>
    ) : (
      <Typography variant="body1" fontWeight={600}>
        {text}
      </Typography>
    )}
  </Stack>
);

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
        sx={{ height: { md: 608 }, overflow: 'auto' }}
        alignItems="center"
        justifyContent="space-between"
      >
        {isPending && (
          <Stack
            width="100%"
            height="100%"
            alignItems="center"
            justifyContent="center"
            sx={{ backdropFilter: 'blue(2px)' }}
          >
            <CircularProgress size={32} />
          </Stack>
        )}
        {data?.items.map((item) => (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            width="100%"
            key={item.id}
            alignItems="center"
            justifyContent="space-between"
            px={2}
            py={2.25}
            spacing={2}
          >
            <Stack direction="column" alignItems={{ xs: 'center', sm: 'start' }} gap={2}>
              {verticalItem(
                t('invitation-code'),
                item.code,
                item.isDefault && <Chip variant="soft" color="success" label={t('default')} />
              )}
              -
              {verticalItem(
                t('total-received-in-tomans')
                // fThousandSeparator(item.amount)
              )}
            </Stack>
            <Stack direction="column" alignItems={{ xs: 'center', sm: 'start' }} gap={3}>
              <Stack direction="row" columnGap={0.8}>
                <Users strokeWidth={1} color={theme.palette.action.disabled} />
                {t('people-invited-', { count: item.count })}
              </Stack>
              <Stack direction="row" gap={3}>
                {verticalItem(t('user-share'), `${Number(item.percent)}%`)}
                {verticalItem(t('friend-share'), `${item.referralFee}%`)}
              </Stack>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
};
