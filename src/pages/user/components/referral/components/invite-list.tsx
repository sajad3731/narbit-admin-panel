import type { FC } from 'react';

import { CircleUser } from 'lucide-react';

import { blue } from '@mui/material/colors';
import { Grid, Paper, Stack, Divider, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { useTable, TablePaginationCustom } from 'src/components/table';

interface InviteItem {
  id: string;
  phone: string;
  code: string;
  amount: number;
  date: string;
}

interface InviteItemProps {
  data: InviteItem[];
}

export const InviteList: FC<InviteItemProps> = ({ data }) => {
  const { t } = useTranslate();

  const table = useTable({
    defaultRowsPerPage: 5,
  });

  const paginatedData = data.slice(
    table.page * table.rowsPerPage,
    table.page * table.rowsPerPage + table.rowsPerPage
  );

  return (
    <Paper sx={{ p: 2, pb: 1 }}>
      <Stack divider={<Divider />} sx={{ height: { md: 552 }, overflow: 'auto' }}>
        {paginatedData.map((item) => (
          <Grid container key={item.id} alignItems="center" p={2.63} spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack direction="row" spacing={1} alignItems="center" flex={1}>
                <CircleUser color="#020617" strokeWidth={1} />
                <Stack direction="column" rowGap={0.5}>
                  <Typography variant="body1" sx={{ color: blue[500] }} fontWeight={600}>
                    {item.phone}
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
                  {item.amount.toLocaleString('fa-IR')}
                </Typography>
              </Stack>
            </Grid>
          </Grid>
        ))}
      </Stack>

      <TablePaginationCustom
        count={data.length}
        page={table.page}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
    </Paper>
  );
};
