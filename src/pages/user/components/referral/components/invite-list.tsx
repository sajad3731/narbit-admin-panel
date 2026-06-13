import type { FC } from 'react';

import { CircleUser } from 'lucide-react';

import { CircularProgress, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import { blue } from '@mui/material/colors';

import { toJalali } from 'src/utils/date';

import { useUserReferrals } from 'src/domains/referral/hooks/useSearchUserReferrals';
import { useTranslate } from 'src/locales';

import { TablePaginationCustom, useTable } from 'src/components/table';

interface InviteItemProps {
  userId?: string;
}

export const InviteList: FC<InviteItemProps> = ({ userId }) => {
  const { t } = useTranslate();

  const table = useTable();

  const { data, isFetching } = useUserReferrals(userId, table);

  return (
    <Paper sx={{ p: 2, pb: 1 }}>
      <Stack divider={<Divider />} sx={{ height: { md: 552 }, overflow: 'auto' }}>
        {isFetching && (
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
        {data?.rows.map((item) => (
          <Grid
            container
            key={item.referralId}
            spacing={2}
            sx={{
              alignItems: 'center',
              p: 2.63,
            }}
          >
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                <CircleUser color="#020617" strokeWidth={1} />
                <Stack
                  direction="column"
                  sx={{
                    rowGap: 0.5,
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 600,
                      color: blue[500],
                    }}
                  >
                    {item.refereePhone}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                    }}
                  >
                    {toJalali(item.date)}
                  </Typography>
                </Stack>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack
                spacing={0.5}
                sx={{
                  alignItems: 'flex-end',
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                  }}
                >
                  {t('invitation-code')}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {item.code}
                </Typography>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <Stack
                spacing={0.5}
                sx={{
                  alignItems: 'flex-end',
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                  }}
                >
                  {t('amount-received-in-toman')}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                  }}
                >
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
