import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { useEffect, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  Box,
  DialogContent,
  DialogTitle,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { toJalali } from '@/utils/date';

import { ParticipatorType } from '@/api/generated/api';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

import { Dialog, type DialogProps } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import { TableHeadCustom, TableNoData, TableSkeleton } from '@/components/table';
import { VerticalItem } from '@/components/vertical-item';

import { searchReferralCampaignPayoutsConfig } from '@/configs/search-configs';
import { useCampaign } from '@/domains/marketing/hooks/useCampaign';
import { useInfiniteSearchReferralCampaignPayouts } from '@/domains/marketing/hooks/useInfiniteSearchReferralCampaignPayouts';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { audienceLabelKey } from '@/types/gift-code.types';

import { getUserListSchema, usersListDefaults, type UsersListFormValues } from '../../schema';
import { UserListRow } from '../table/user-list-row';

interface UserListModalProps extends DialogProps {
  campaignId: string | null;
}

/**
 * The campaign's users, as two lists: the referees it rewarded and the
 * referrers who brought them in. Both come from the same payout search, asked
 * one leg at a time — the tab decides which.
 */
export const UserListModal: FC<UserListModalProps> = ({ campaignId, ...props }) => {
  const { t } = useTranslate('common');

  const { can } = useRoles();
  // Reading the campaign and reading who it paid are two permissions: without
  // the second one the tabs and the list are not rendered, and nothing is asked
  // for — the summary above them stays.
  const canReadCampaign = can(PERM.marketingGetCampaign);
  const canReadPayouts = can(PERM.marketingSearchReferralCampaignPayouts);

  const [role, setRole] = useState<ParticipatorType>(ParticipatorType.REFEREE);

  const methods = useForm<UsersListFormValues>({
    resolver: zodResolver(getUserListSchema(t) as any),
    defaultValues: usersListDefaults,
  });

  useEffect(() => {
    if (props.open) {
      methods.reset(usersListDefaults);
      setRole(ParticipatorType.REFEREE);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);

  // No `table` — the list pages itself as the admin scrolls, so page and size
  // belong to the infinite query rather than here.
  const params = useTableSearchParams<{ search?: string | null }, UsersListFormValues>({
    control: methods.control,
    searchField: 'search',
    searchConfig: searchReferralCampaignPayoutsConfig,
  });

  const { data: campaign, isFetching: campaignLoading } = useCampaign(
    props.open && canReadCampaign ? (campaignId ?? undefined) : undefined
  );

  const {
    data: users,
    isLoading: usersLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteSearchReferralCampaignPayouts(
    props.open && canReadPayouts ? campaignId : null,
    role,
    params.search
  );

  const rows = users?.rows ?? [];

  const isReferee = role === ParticipatorType.REFEREE;

  // The pages are hidden from the admin: the next one is fetched as the row that
  // closes the list comes into view inside the table's own scroll container.
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) fetchNextPage();
      },
      { root: scrollRef.current, rootMargin: '120px' }
    );

    if (props.open && sentinel && hasNextPage && !isFetchingNextPage) {
      observer.observe(sentinel);
    }

    return () => observer.disconnect();
  }, [props.open, hasNextPage, isFetchingNextPage, fetchNextPage, rows.length]);

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('user') },
    { label: isReferee ? t('gift.date-received') : t('campaign.first-received-date') },
    // Carries the chevron that says the row opens the user.
    { label: '' },
  ];

  return (
    <Dialog
      {...props}
      slotProps={{
        paper: {
          sx: {
            width: '100%',
            maxWidth: 520,
          },
        },
      }}
    >
      <DialogTitle>{t('campaign.users-title')}</DialogTitle>
      <DialogContent sx={{ pb: 3 }}>
        <Stack direction="column" spacing={3}>
          {/* A role that may read who a campaign paid but not the campaign
              itself still gets the lists — only this summary goes. */}
          {canReadCampaign && (
            <Stack direction="column" spacing={1}>
              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: 'background.neutral',
                  p: { xs: 1, sm: 2, md: 3 },
                  borderRadius: 1,
                }}
                spacing={2}
              >
                <VerticalItem
                  title={t('campaign.name')}
                  text={campaign?.name}
                  isLoading={campaignLoading}
                />
                <VerticalItem
                  title={t('campaign.campaign-type')}
                  text={campaign ? t(`campaign.types.${campaign.campaign_type}`) : ''}
                  isLoading={campaignLoading}
                />
                <VerticalItem
                  title={t('currency')}
                  text={campaign?.currency_type_meta?.persian_name || campaign?.currency_type}
                  isLoading={campaignLoading}
                />
                <VerticalItem
                  title={t('campaign.budget-cap')}
                  text={
                    <ShowCurrency
                      persianDigits
                      value={campaign?.usage_limit_amount}
                      currencyType={campaign?.currency_type}
                      typographyProps={{
                        sx: {
                          fontWeight: 'bold',
                        },
                      }}
                    />
                  }
                  isLoading={campaignLoading}
                />
              </Stack>
              <Stack
                direction="row"
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: 'background.neutral',
                  p: { xs: 1, sm: 2, md: 3 },
                  borderRadius: 1,
                }}
                spacing={2}
              >
                <VerticalItem
                  title={t('users')}
                  text={campaign ? t(audienceLabelKey(campaign.audience_type)) : ''}
                  isLoading={campaignLoading}
                />
                <VerticalItem
                  title={t('gift.action')}
                  text={
                    campaign?.condition_action_type
                      ? t(`gift.actions.${campaign.condition_action_type}`)
                      : t('gift.no-action')
                  }
                  isLoading={campaignLoading}
                />
                <VerticalItem
                  title={t('gift.start-date')}
                  text={toJalali(campaign?.started_at, 'YYYY/MM/DD - HH:mm')}
                  isLoading={campaignLoading}
                  textTypographyProps={{
                    sx: {
                      direction: 'rtl',
                    },
                  }}
                />
                <VerticalItem
                  title={t('gift.end-date')}
                  text={toJalali(campaign?.ended_at, 'YYYY/MM/DD - HH:mm')}
                  isLoading={campaignLoading}
                  textTypographyProps={{
                    sx: {
                      direction: 'rtl',
                    },
                  }}
                />
              </Stack>
            </Stack>
          )}

          {canReadPayouts && (
            <>
              <Box>
                <Tabs
                  value={role}
                  variant="fullWidth"
                  onChange={(_, value: ParticipatorType) => setRole(value)}
                  sx={{ borderBottom: 0.5, borderColor: 'divider' }}
                >
                  <Tab value={ParticipatorType.REFEREE} label={t('campaign.referee-users')} />
                  <Tab value={ParticipatorType.REFERRER} label={t('campaign.referrer-users')} />
                </Tabs>
              </Box>

              <Form methods={methods}>
                <Field.Text
                  fullWidth
                  label={t('users-search')}
                  placeholder={t('search-for-a-name-or-contact-number')}
                  name="search"
                />
              </Form>

              <Box>
                <Scrollbar ref={scrollRef} fillContent={false} sx={{ maxHeight: 420 }}>
                  <Table stickyHeader sx={{ minWidth: 420 }}>
                    <TableHeadCustom headCells={TABLE_HEAD} />
                    <TableBody>
                      {usersLoading ? (
                        <TableSkeleton rowCount={5} cellCount={TABLE_HEAD.length} />
                      ) : (
                        <>
                          {rows.map((row) => (
                            <UserListRow key={row.user_uuid} row={row} />
                          ))}
                          {isFetchingNextPage && (
                            <TableSkeleton rowCount={3} cellCount={TABLE_HEAD.length} />
                          )}
                          {/* Watched by the observer above — reaching it loads
                              the next page. */}
                          {hasNextPage && (
                            <TableRow ref={sentinelRef}>
                              <TableCell colSpan={TABLE_HEAD.length} sx={{ p: 0, border: 0 }} />
                            </TableRow>
                          )}
                          <TableNoData notFound={!rows.length} />
                        </>
                      )}
                    </TableBody>
                  </Table>
                </Scrollbar>
              </Box>
            </>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
