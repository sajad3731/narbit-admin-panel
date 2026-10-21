import type { FC } from 'react';
import type { GetUserReferralSummaryOutputDTOV1 } from '@/api/generated/api';

import { CircleUser } from 'lucide-react';
import { useState } from 'react';

import { Chip, CircularProgress, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import { blue } from '@mui/material/colors';

import { toJalali } from '@/utils/date';
import { fullNameCreator } from '@/utils/string';

import { useUserReferrals } from '@/domains/referral/hooks/useSearchUserReferrals';
import { useTranslate } from '@/locales';

import { EmptyContent } from '@/components/empty-content';
import { ShowCurrency } from '@/components/show-currency';
import { TablePaginationCustom, useTable } from '@/components/table';
import { UsernameLink } from '@/components/username-link';

import { INVITEES_FILTER, inviteesFilterToIsAuthed, type InviteesFilterValue } from '../constants';

import { InviteesFilter } from './invitees-filter';

interface InviteListProps {
  userId?: string;
  /** Feeds the filter's counts; absent when the role may not read the summary. */
  summary?: GetUserReferralSummaryOutputDTOV1;
}

export const InviteList: FC<InviteListProps> = ({ userId, summary }) => {
  const { t } = useTranslate();

  const table = useTable();

  const [filter, setFilter] = useState<InviteesFilterValue>(INVITEES_FILTER.ALL);

  const { data, isFetching } = useUserReferrals(userId, {
    page: table.page,
    rowsPerPage: table.rowsPerPage,
    is_authed: inviteesFilterToIsAuthed(filter),
  });

  const handleFilterChange = (value: InviteesFilterValue) => {
    setFilter(value);
    table.onResetPage();
  };

  return (
    <>
      <InviteesFilter value={filter} onChange={handleFilterChange} summary={summary} />
      <Paper sx={{ p: 2, pb: 1 }}>
        <Stack divider={<Divider />} sx={{ height: { md: 497 }, overflow: 'auto' }}>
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
          {!isFetching && !data?.items.length && <EmptyContent />}
          {!isFetching &&
            data?.items.map((item) => {
              const name = fullNameCreator(item.referee_first_name, item.referee_last_name);

              return (
                <Grid
                  container
                  key={item.user_referral_uuid}
                  spacing={2}
                  sx={{
                    alignItems: 'center',
                    p: 2.63,
                  }}
                >
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        alignItems: 'center',
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      <CircleUser color="#020617" strokeWidth={1} style={{ flexShrink: 0 }} />
                      <Stack
                        direction="column"
                        sx={{
                          rowGap: 0.5,
                          minWidth: 0,
                        }}
                      >
                        <Stack direction="row" sx={{ alignItems: 'center', columnGap: 1 }}>
                          {/* No name yet (a fresh sign-up) — the phone number stands in, still linking to the user. */}
                          <UsernameLink
                            id={item.referee_uuid}
                            username={name === '-' ? item.referee_phone_number : name}
                            typographyProps={{
                              variant: 'body1',
                              sx: { fontWeight: 600, color: blue[500] },
                            }}
                          />
                          <Chip
                            size="small"
                            variant="soft"
                            color={item.is_authed ? 'success' : 'default'}
                            label={item.is_authed ? t('kyc-verified') : t('kyc-not-verified')}
                          />
                        </Stack>
                        {name !== '-' && (
                          <Typography
                            variant="caption"
                            sx={{ color: 'text.secondary', direction: 'ltr', textAlign: 'left' }}
                          >
                            {item.referee_phone_number}
                          </Typography>
                        )}
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                          }}
                        >
                          {toJalali(item.referred_at)}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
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
                        {item.refer_code}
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
                      {/* Already toman — no currency on the row means IRR. */}
                      <ShowCurrency
                        value={item.bonus_received}
                        typographyProps={{ variant: 'h6' }}
                      />
                    </Stack>
                  </Grid>
                </Grid>
              );
            })}
        </Stack>
        <TablePaginationCustom
          count={data?.total_count || 0}
          page={table.page}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
    </>
  );
};
