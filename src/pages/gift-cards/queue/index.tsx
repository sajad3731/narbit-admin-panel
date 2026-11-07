import type { TableHeadCellProps } from '@/components/table';
import type {
  CardServiceQueueItemOutputDTOV1,
  CardServiceSearchCardServiceQueueParams,
} from '@/api/generated/api';
import type { FC } from 'react';
import type { QueueFiltersValues } from './schema';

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
import { toApiDateTime } from '@/utils/date';
import { fNumber } from '@/utils/number';

import { StatusChip } from '../components/status-chip';
import { displayPhone, fUsdt, orderPath, toSearchParams } from '../utils';
import { AgeCell } from './components/age-cell';
import { QueueFilters } from './components/queue-filters';
import { queueFiltersDefaults } from './schema';

// ----------------------------------------------------------------------

/** The operators' work list. Oldest first, because the SLA runs from `created_at`. */
const QueuePage: FC = () => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const { user } = useAuthContext();

  const table = useTable({
    defaultRowsPerPage: 25,
    defaultOrderBy: 'CREATED_AT',
    defaultOrder: 'asc',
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

  const { data, isPending, dataUpdatedAt } = useQueue({
    ...toSearchParams(filters),
    kinds: [QUEUE_KIND_GIFT_CARD],
    created_at_from: toApiDateTime(created_at_from as never, 'start'),
    created_at_to: toApiDateTime(created_at_to as never, 'end'),
    assigned_admin: assigned_to_me ? user?.preferred_username : undefined,
  } as CardServiceSearchCardServiceQueueParams);

  const rows = data?.items ?? [];

  // The SLA only comes with the queue-age report; operators without it use the default.
  const { can } = useRoles();
  const { data: queueAge } = useQueueAge(can(PERM.cardServiceReportGiftCardQueueAge));
  const slaMinutes = queueAge?.sla_alert_minutes ?? DEFAULT_SLA_MINUTES;

  const claim = useClaimOrder();

  const onClaim = async (row: CardServiceQueueItemOutputDTOV1) => {
    try {
      await claim.mutateAsync(row.gift_card_order_uuid);
      push(orderPath(row.gift_card_order_uuid));
    } catch {
      // `useClaimOrder` explains a lost claim and reloads the queue
    }
  };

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
      <Stack spacing={0.5}>
        <Typography variant="h4">{t('gift-card.queue.title')}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('gift-card.queue.subtitle', { minutes: slaMinutes })}
        </Typography>
      </Stack>

      <Paper>
        <Form methods={methods}>
          <QueueFilters />
        </Form>
        <Scrollbar>
          <Table sx={{ minWidth: 1100 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              onSort={table.onSort}
            />
            <TableBody>
              {isPending ? (
                <TableSkeleton rowCount={5} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row) => (
                    <TableRow
                      key={row.gift_card_order_uuid}
                      hover
                      sx={{ '& td': { borderBottomStyle: 'dashed' } }}
                    >
                      <TableCell>
                        <Link
                          component={RouterLink}
                          href={orderPath(row.gift_card_order_uuid)}
                          variant="subtitle2"
                          dir="ltr"
                        >
                          {row.order_number}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <AgeCell row={row} fetchedAt={dataUpdatedAt} slaMinutes={slaMinutes} />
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
                        <Typography variant="body2" noWrap>
                          {row.brand_name}
                        </Typography>
                        <Typography
                          variant="caption"
                          dir="ltr"
                          className="ss02"
                          sx={{ color: 'text.secondary', display: 'block', textAlign: 'start' }}
                        >
                          {row.country_code} · {fNumber(row.face_value)} {row.currency_code}
                        </Typography>
                      </TableCell>
                      <TableCell align="center" className="ss02">
                        {row.quantity}
                      </TableCell>
                      <TableCell className="ss02" sx={{ whiteSpace: 'nowrap' }}>
                        {fUsdt(row.total_usdt)}
                      </TableCell>
                      <TableCell>
                        <StatusChip status={row.status_type} />
                      </TableCell>
                      <TableCell>{row.assigned_admin ?? '-'}</TableCell>
                      <TableCell align="center">
                        {row.status_type === 'PENDING' && (
                          <Can perm={PERM.cardServiceClaimGiftCardOrder}>
                            <Button
                              size="small"
                              variant="contained"
                              disabled={claim.isPending}
                              onClick={() => void onClaim(row)}
                            >
                              {t('gift-card.actions.claim')}
                            </Button>
                          </Can>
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
