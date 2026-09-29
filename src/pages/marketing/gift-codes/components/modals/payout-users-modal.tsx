import type { MarketingSearchCampaignPayoutsParams } from '@/api/generated/api';
import { GiftCodeType } from '@/api/generated/api';
import { Dialog, type DialogProps } from '@/components/dialog';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import type { TableHeadCellProps } from '@/components/table';
import { TableHeadCustom, TableNoData, TableSkeleton } from '@/components/table';
import { VerticalItem } from '@/components/vertical-item';
import { useGiftCodeCampaign } from '@/domains/marketing/hooks/useGiftCodeCampaign';
import { useInfiniteSearchCampaignPayouts } from '@/domains/marketing/hooks/useInfiniteSearchCampaignPayouts';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';
import {
  Box,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';
import { useEffect, useRef, type FC } from 'react';

import { Field, Form } from '@/components/hook-form';
import { searchPayoutUsersConfig } from '@/configs/search-configs';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { PayoutUsersFormValues } from '../../schema';
import { getPayoutUsersSchema, payoutUsersDefaults } from '../../schema';
import { PayoutUserRow } from '../table/payout-user-row';

interface PayoutUsersModalProps extends DialogProps {
  campaignId: string | null;
}

export const PayoutUsersModal: FC<PayoutUsersModalProps> = ({ campaignId, ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<PayoutUsersFormValues>({
    resolver: zodResolver(getPayoutUsersSchema(t) as any),
    defaultValues: payoutUsersDefaults,
  });

  // ── Params ───────────────────────────────────────────────────────────────
  // One box, two params: the detector reads what was typed and sends a digit run
  // as `phone_number` and a name as `search`. No `table` — the list pages itself
  // as the admin scrolls, so page/size belong to the infinite query, not here.
  const params = useTableSearchParams<MarketingSearchCampaignPayoutsParams, PayoutUsersFormValues>({
    control: methods.control,
    searchField: 'search',
    searchConfig: searchPayoutUsersConfig,
  });

  // Each opening starts from an empty box — the previous campaign's search would
  // otherwise filter the list of a campaign it has nothing to do with.
  useEffect(() => {
    if (props.open) methods.reset(payoutUsersDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);

  const { data: campaign, isFetching: campaignLoading } = useGiftCodeCampaign(
    props?.open ? (campaignId ?? undefined) : undefined
  );

  const {
    data: payoutUsers,
    isLoading: payoutUsersLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteSearchCampaignPayouts(props?.open ? (campaignId ?? undefined) : undefined, params);

  const rows = payoutUsers?.rows || [];

  const isStatic = campaign?.gift_code_type === GiftCodeType.STATIC;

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

    if (props?.open && sentinel && hasNextPage && !isFetchingNextPage) {
      observer.observe(sentinel);
    }

    return () => observer.disconnect();
  }, [props?.open, hasNextPage, isFetchingNextPage, fetchNextPage, rows.length]);

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('user') },
    { label: isStatic ? t('gift.date-received') : t('gift.use-date') },
    // A static campaign hands every beneficiary the same code, and that code is
    // already in the summary above — only the unique one repeats it per row.
    ...(isStatic ? [] : [{ label: t('gift.code') }]),
  ];

  return (
    <Dialog
      {...props}
      slotProps={{
        paper: {
          sx: {
            width: '100%',
          },
        },
      }}
    >
      <DialogTitle>{t('gift.used')}</DialogTitle>
      <DialogContent sx={{ pb: 3 }}>
        <Stack direction="column" spacing={3}>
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
                title={t('gift.code-type')}
                text={t(`gift.code-types.${campaign?.gift_code_type}`)}
                isLoading={campaignLoading}
              />
              <VerticalItem
                title={t('gift.gift-amount')}
                text={
                  <ShowCurrency
                    persianDigits
                    value={campaign?.reward_amount}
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
              <VerticalItem
                title={t('gift.used')}
                text={
                  <ShowCurrency
                    persianDigits
                    value={payoutUsers?.total_count}
                    currencyType={t('person')}
                    typographyProps={{
                      sx: {
                        fontWeight: 'bold',
                      },
                    }}
                  />
                }
                isLoading={payoutUsersLoading}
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
                title={t('gift.start-date')}
                text={toJalali(campaign?.started_at, 'YYYY/MM/DD HH:mm')}
                isLoading={campaignLoading}
                textTypographyProps={{
                  sx: {
                    direction: 'rtl',
                  },
                }}
              />
              <VerticalItem
                title={t('gift.end-date')}
                text={toJalali(campaign?.ended_at, 'YYYY/MM/DD HH:mm')}
                isLoading={campaignLoading}
                textTypographyProps={{
                  sx: {
                    direction: 'rtl',
                  },
                }}
              />
              {isStatic && (
                <VerticalItem
                  title={t('gift.code')}
                  text={
                    <Stack direction="column">
                      <span dir="ltr">{campaign?.code || '-'}</span>
                      {campaign?.equivalent_code && (
                        <Typography
                          variant="caption"
                          dir="ltr"
                          sx={{ color: 'text.secondary', fontWeight: 400 }}
                        >
                          {campaign.equivalent_code}
                        </Typography>
                      )}
                    </Stack>
                  }
                  isLoading={campaignLoading}
                />
              )}
            </Stack>
          </Stack>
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
                  {payoutUsersLoading ? (
                    <TableSkeleton rowCount={5} cellCount={TABLE_HEAD.length} />
                  ) : (
                    <>
                      {rows.map((row) => (
                        <PayoutUserRow key={row.id} row={row} showCode={!isStatic} />
                      ))}
                      {isFetchingNextPage && (
                        <TableSkeleton rowCount={3} cellCount={TABLE_HEAD.length} />
                      )}
                      {/* Watched by the observer above — reaching it loads the next page. */}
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
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
