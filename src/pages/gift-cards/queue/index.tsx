import type { TableHeadCellProps } from '@/components/table';
import type {
  CardServiceQueueItemOutputDTOV1,
  CardServiceSearchCardServiceQueueParams,
} from '@/api/generated/api';
import type { FC } from 'react';
import { getTableLoadState, staleBodySx, TableFetchingBar } from '../components/table-fetching';
import type { QueueFiltersValues } from './schema';

import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  Button,
  Chip,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { Label } from '@/components/label';

import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';
import { UsernameLink } from '@/components/username-link';

import { useAuthContext } from '@/auth/context/use-auth-context';
import { Can } from '@/auth/guard';
import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { DEFAULT_SLA_MINUTES, QUEUE_KIND_GIFT_CARD } from '@/domains/gift-cards/constants';
import { useClaimOrder } from '@/domains/gift-cards/hooks/useOrder';
import { useQueue } from '@/domains/gift-cards/hooks/useQueue';
import { useQueueAge } from '@/domains/gift-cards/hooks/useReports';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { useTranslate } from '@/locales';
import { RouterLink } from '@/routes/components';
import { useRouter } from '@/routes/hooks';
import { toApiDateTime, toJalali } from '@/utils/date';
import { fNumber } from '@/utils/number';

import { PriceBreakdown } from '../components/price-breakdown';
import { StatusChip } from '../components/status-chip';
import { displayPhone, orderPath, toSearchParams } from '../utils';
import { AgeCell } from './components/age-cell';
import { QueueFilters } from './components/queue-filters';
import { queueFiltersDefaults } from './schema';
import { GuideButton } from '../components/guide/guide-button';

// ----------------------------------------------------------------------

/**
 * The operators' work list: newest first, opening on what still waits for a claim. The
 * age column still marks every order that ran past the SLA.
 */
const QueuePage: FC = () => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const { user } = useAuthContext();

  const table = useTable({
    defaultRowsPerPage: 25,
    defaultOrderBy: 'CREATED_AT',
    defaultOrder: 'desc',
  });

  const methods = useForm<QueueFiltersValues>({ defaultValues: queueFiltersDefaults });
  const { created_at_from, created_at_to, assigned_to_me, ...filters } = useTableSearchParams<
    QueueFiltersValues & Partial<typeof table>,
    QueueFiltersValues
  >({
    control: methods.control,
    filterFields: ['status_types', 'created_at_from', 'created_at_to', 'assigned_to_me'],
    table,
  });

  const { data, isPending, isFetching, isPlaceholderData, dataUpdatedAt } = useQueue({
    ...toSearchParams(filters),
    kinds: [QUEUE_KIND_GIFT_CARD],
    created_at_from: toApiDateTime(created_at_from as never, 'start'),
    created_at_to: toApiDateTime(created_at_to as never, 'end'),
    assigned_admin: assigned_to_me ? user?.preferred_username : undefined,
  } as CardServiceSearchCardServiceQueueParams);

  const rows = data?.items ?? [];
  const load = getTableLoadState({ isPending, isFetching, isPlaceholderData });

  // The SLA only comes with the queue-age report; operators without it use the default.
  const { can } = useRoles();
  const { data: queueAge } = useQueueAge(can(PERM.cardServiceReportGiftCardQueueAge));
  const slaMinutes = queueAge?.sla_alert_minutes ?? DEFAULT_SLA_MINUTES;

  const claim = useClaimOrder();
  // Only the row being claimed spins; the others stay usable for whoever is fastest.
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const onClaim = async (row: CardServiceQueueItemOutputDTOV1) => {
    setClaimingId(row.gift_card_order_uuid);
    try {
      await claim.mutateAsync(row.gift_card_order_uuid);
      push(orderPath(row.gift_card_order_uuid));
    } catch {
      // `useClaimOrder` explains a lost claim and reloads the queue
    } finally {
      setClaimingId(null);
    }
  };

  const me = user?.preferred_username;

  // While new filters load, the placeholder rows report `dataUpdatedAt` 0: keep the time
  // of the last real answer, or the ages would count from 1970 and the header would jump.
  const [fetchedAt, setFetchedAt] = useState(dataUpdatedAt);
  if (dataUpdatedAt && dataUpdatedAt !== fetchedAt) setFetchedAt(dataUpdatedAt);

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.order-number') },
    { label: t('gift-card.fields.age'), id: 'CREATED_AT' },
    { label: t('gift-card.fields.user') },
    { label: t('gift-card.fields.item') },
    { label: t('gift-card.fields.quantity'), align: 'center' },
    { label: t('gift-card.fields.total'), id: 'TOTAL_USDT' },
    { label: t('gift-card.fields.status') },
    { label: t('gift-card.fields.assigned-admin') },
    { label: t('action'), align: 'center' },
  ];

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
      >
        <Stack spacing={0.5}>
          <Typography variant="h4">{t('gift-card.queue.title')}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }} className="ss02">
            {t('gift-card.queue.subtitle', { minutes: slaMinutes })}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          {queueAge && (
            <>
              <Label variant="soft" color="default" className="ss02">
                {t('gift-card.reports.open-count')}:{' '}
                {queueAge.items.reduce((sum, item) => sum + item.order_count, 0)}
              </Label>
              <Label
                variant="soft"
                color={queueAge.sla_breached_count ? 'error' : 'success'}
                className="ss02"
              >
                {t('gift-card.queue.breached')}: {queueAge.sla_breached_count}
              </Label>
            </>
          )}
          {fetchedAt > 0 && (
            <Stack
              direction="row"
              spacing={0.75}
              sx={{ alignItems: 'center', color: 'text.secondary' }}
              aria-live="polite"
            >
              <RefreshCw size={14} aria-hidden />
              <Typography variant="caption" className="ss02">
                {t('gift-card.queue.updated-at', {
                  time: toJalali(fetchedAt, 'HH:mm:ss'),
                })}
              </Typography>
            </Stack>
          )}
          <GuideButton guide="queue" />
        </Stack>
      </Stack>

      <Paper>
        <Form methods={methods}>
          <QueueFilters assignedToMeDisabled={!me} />
        </Form>
        <TableFetchingBar active={load.showBar} />
        <Scrollbar>
          <Table
            aria-busy={load.showBar}
            sx={{ minWidth: 1100, fontVariantNumeric: 'tabular-nums' }}
          >
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              onSort={table.onSort}
            />
            <TableBody sx={staleBodySx(load.stale)}>
              {load.showSkeleton ? (
                <TableSkeleton rowCount={5} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row) => (
                    <TableRow
                      key={row.gift_card_order_uuid}
                      hover
                      sx={{ cursor: 'pointer', '& td': { borderBottomStyle: 'dashed' } }}
                      onClick={() => push(orderPath(row.gift_card_order_uuid))}
                    >
                      <TableCell>
                        <Link
                          component={RouterLink}
                          href={orderPath(row.gift_card_order_uuid)}
                          variant="subtitle2"
                          dir="ltr"
                          onClick={(event) => event.stopPropagation()}
                        >
                          {row.order_number}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <AgeCell row={row} fetchedAt={fetchedAt} slaMinutes={slaMinutes} />
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
                          <UsernameLink
                            id={row.user?.user_uuid}
                            username={displayPhone(row.user)}
                            firstName={row.user?.first_name ?? undefined}
                            lastName={row.user?.last_name ?? undefined}
                          />
                          {row.user && (
                            <Chip
                              size="small"
                              variant="outlined"
                              label={t(`kyc-level.${row.user.kyc_level_type}`)}
                            />
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap translate="no">
                          {row.brand_name}
                        </Typography>
                        {/* Block in the page's direction, so it lines up under the brand; LTR inside. */}
                        <Typography
                          variant="caption"
                          component="div"
                          className="ss02"
                          sx={{ color: 'text.secondary' }}
                        >
                          <span dir="ltr">
                            {row.country_code} · {fNumber(row.face_value)} {row.currency_code}
                          </span>
                        </Typography>
                      </TableCell>
                      <TableCell align="center" className="ss02">
                        {row.quantity}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <PriceBreakdown row={row} />
                      </TableCell>
                      <TableCell>
                        <StatusChip status={row.status_type} />
                      </TableCell>
                      <TableCell>
                        {row.assigned_admin && row.assigned_admin === me ? (
                          <Label variant="soft" color="info">
                            {t('gift-card.queue.you')}
                          </Label>
                        ) : (
                          (row.assigned_admin ?? '-')
                        )}
                      </TableCell>
                      <TableCell align="center" onClick={(event) => event.stopPropagation()}>
                        {row.status_type === 'PENDING' && (
                          <Can perm={PERM.cardServiceClaimGiftCardOrder}>
                            <Button
                              size="small"
                              variant="contained"
                              loading={claimingId === row.gift_card_order_uuid}
                              disabled={!!claimingId && claimingId !== row.gift_card_order_uuid}
                              onClick={() => void onClaim(row)}
                            >
                              {t('gift-card.actions.claim')}
                            </Button>
                          </Can>
                        )}
                        {row.status_type === 'IN_PROGRESS' && row.assigned_admin === me && (
                          <Button
                            size="small"
                            variant="soft"
                            color="primary"
                            component={RouterLink}
                            href={orderPath(row.gift_card_order_uuid)}
                          >
                            {t('gift-card.actions.open')}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
        <TablePaginationCustom
          page={table.page}
          count={data?.total_count ?? 0}
          rowsPerPage={table.rowsPerPage}
          rowsPerPageOptions={[10, 25, 50]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
    </Stack>
  );
};

export default QueuePage;
