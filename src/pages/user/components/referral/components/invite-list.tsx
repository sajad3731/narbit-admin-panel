import type { FC } from 'react';

import { CircleUser } from 'lucide-react';

import { blue } from '@mui/material/colors';
import { Grid, Paper, Stack, Divider, Typography, CircularProgress } from '@mui/material';

import { removePhoneCountryPrefix } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';
import { useUserReferrals } from 'src/domains/referral/hooks/useUserReferrals';

import { useTable, TablePaginationCustom } from 'src/components/table';

interface InviteItemProps {
  userId?: string;
}

export const InviteList: FC<InviteItemProps> = ({ userId }) => {
  const { t } = useTranslate();

  const table = useTable();

  const { data, isPending } = useUserReferrals(userId!, table, {
    query: { enabled: Boolean(userId) },
  });

  return (
    <Paper sx={{ p: 2, pb: 1 }}>
      <Stack divider={<Divider />} sx={{ height: { md: 552 }, overflow: 'auto' }}>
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
        {data?.rows.map((item) => (
          <Grid container key={item.referralId} alignItems="center" p={2.63} spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack direction="row" spacing={1} alignItems="center" flex={1}>
                <CircleUser color="#020617" strokeWidth={1} />
                <Stack direction="column" rowGap={0.5}>
                  <Typography variant="body1" sx={{ color: blue[500] }} fontWeight={600}>
                    {removePhoneCountryPrefix(item.refereePhone)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.date}
                  </Typography>
                </Stack>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack spacing={0.5} alignItems="flex-end">
                <Typography variant="caption" color="text.secondary">
                  {t('invitation-code')}
                </Typography>
                <Typography variant="h6" fontWeight={600}>
                  {item.code}
                </Typography>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack spacing={0.5} alignItems="flex-end">
                <Typography variant="caption" color="text.secondary">
                  {t('amount-received-in-tomans')}
                </Typography>
                <Typography variant="h6" fontWeight={700}>
                  -{/* {item.amount.toLocaleString('fa-IR')} */}
                </Typography>
              </Stack>
            </Grid>
          </Grid>
        ))}
      </Stack>

      <TablePaginationCustom
        count={data?.rows.length || 0}
        page={table.page}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
    </Paper>
  );
};
