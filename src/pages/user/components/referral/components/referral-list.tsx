import type { FC } from 'react';

import { Users } from 'lucide-react';

import { Chip, Paper, Stack, Divider, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { useTable } from 'src/components/table';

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

interface ReferralItem {
  id: string;
  code: string;
  amount: number;
  userShare: number;
  friendShare: number;
  isDefault: boolean;
  persons: number;
}

interface ReferralItemProps {
  data: ReferralItem[];
}

export const ReferralList: FC<ReferralItemProps> = ({ data }) => {
  const { t } = useTranslate();

  const table = useTable({
    defaultRowsPerPage: 5,
  });

  const paginatedData = data.slice(
    table.page * table.rowsPerPage,
    table.page * table.rowsPerPage + table.rowsPerPage
  );

  return (
    <Paper sx={{ p: 2, height: { md: 640 }, overflow: 'auto' }}>
      <Stack divider={<Divider flexItem />} alignItems="center" justifyContent="space-between">
        {paginatedData.map((item) => (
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
              {verticalItem(t('total-received-in-tomans'), fThousandSeparator(item.amount))}
            </Stack>
            <Stack direction="column" alignItems={{ xs: 'center', sm: 'start' }} rowGap={2}>
              <Stack direction="row" columnGap={0.8}>
                <Users strokeWidth={1} color="#09090B" />
                {t('people-invited-', { count: item.persons })}
              </Stack>
              <Stack direction="row" rowGap={2}>
                {verticalItem(t('user-share'), `${item.userShare}%`)}
                {verticalItem(t('friend-share'), `${item.friendShare}%`)}
              </Stack>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
};
