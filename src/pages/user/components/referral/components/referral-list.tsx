import type { FC } from 'react';

import { Users } from 'lucide-react';

import { Chip, Paper, Stack, Divider, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useUserReferralConfigs } from 'src/domains/referral/hooks/useUserReferralConfigs';

const MOCK_REFERRAL_LIST = [
  {
    id: '1',
    code: 'DFJDDKLM',
    amount: 555555,
    percent: 80,
    referralFee: 20,
    isDefault: true,
    count: 200,
  },
  {
    id: '1',
    code: 'KJBKHGKK',
    amount: 23235235,
    percent: 50,
    referralFee: 50,
    isDefault: false,
    count: 1000,
  },
];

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

  const { data } = useUserReferralConfigs(userId!, { query: { enabled: Boolean(userId) } });

  return (
    <Paper sx={{ p: 2, height: { md: 640 }, overflow: 'auto' }}>
      <Stack divider={<Divider flexItem />} alignItems="center" justifyContent="space-between">
        {(data || MOCK_REFERRAL_LIST)?.map((item) => (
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
            <Stack direction="column" alignItems={{ xs: 'center', sm: 'start' }} rowGap={2}>
              {verticalItem(
                t('invitation-code'),
                item.code,
                item.isDefault && <Chip variant="soft" color="success" label={t('default')} />
              )}
              -
              {/* {verticalItem(t('total-received-in-tomans'), fThousandSeparator(item.amount))} */}
            </Stack>
            <Stack direction="column" alignItems={{ xs: 'center', sm: 'start' }} rowGap={2}>
              <Stack direction="row" columnGap={0.8}>
                <Users strokeWidth={1} color="#09090B" />
                {t('people-invited-', { count: item.count })}
              </Stack>
              <Stack direction="row" rowGap={2}>
                {verticalItem(t('user-share'), `${item.percent}%`)}
                {verticalItem(t('friend-share'), `${item.referralFee}%`)}
              </Stack>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
};
