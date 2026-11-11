import type {
  CardServiceSearchCardServiceQueueParams,
  ServiceRequestStatusType,
} from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { useForm, useWatch } from 'react-hook-form';

import {
  Box,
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

import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';
import { UsernameLink } from '@/components/username-link';

import { SERVICE_REQUEST_STATUSES } from '@/domains/gift-cards/constants';
import { useDiscountCodeOrders } from '@/domains/gift-cards/hooks/useDiscountCodes';
import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';
import { useTranslate } from '@/locales';
import { RouterLink } from '@/routes/components';
import { useRouter } from '@/routes/hooks';
import { fNumber } from '@/utils/number';

import { PriceBreakdown } from '../../../components/price-breakdown';
import { StatusChip } from '../../../components/status-chip';
import {
  getTableLoadState,
  staleBodySx,
  TableFetchingBar,
} from '../../../components/table-fetching';
import { displayPhone, fDateTime, fUsdt, orderPath, toSearchParams } from '../../../utils';

// ----------------------------------------------------------------------

interface OrdersFilters {
  status_types: ServiceRequestStatusType[];
}

/**
 * The queue narrowed to one code. No status is preselected: unlike the working queue,
 * this is a record, and it should show the canceled and rejected orders too (those are
 * the ones the usage counters leave out).
 */
export const OrdersTab: FC<{ codeId: string }> = ({ codeId }) => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const table = useTable({
    defaultRowsPerPage: 10,
    defaultOrderBy: 'CREATED_AT',
    defaultOrder: 'desc',
  });

  const methods = useForm<OrdersFilters>({ defaultValues: { status_types: [] } });
  const statusTypes = useWatch({ control: methods.control, name: 'status_types' });
  useResetPageOnChange(table, [statusTypes]);

  const query = useDiscountCodeOrders(codeId, {
    ...toSearchParams({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      order: table.order,
      orderBy: table.orderBy,
    }),
    status_types: statusTypes.length ? statusTypes : undefined,
  } as CardServiceSearchCardServiceQueueParams);
  const { data } = query;
  const load = getTableLoadState(query);
  const rows = data?.items ?? [];

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.order-number') },
    { label: t('gift-card.fields.created-at'), id: 'CREATED_AT' },
    { label: t('gift-card.fields.user') },
    { label: t('gift-card.fields.item') },
    { label: t('gift-card.discount.fields.discount') },
    { label: t('gift-card.fields.total'), id: 'TOTAL_USDT' },
    { label: t('gift-card.fields.status') },
  ];

  return (
    <Paper className="ss02">
      <Form methods={methods}>
        <Box sx={{ p: 2, maxWidth: 320 }}>
          <Field.MultiSelect
            name="status_types"
            label={t('gift-card.fields.status')}
            fullWidth
            clearable
            options={SERVICE_REQUEST_STATUSES.map((value) => ({
              value,
              label: t(`gift-card.status.${value}`),
            }))}
          />
        </Box>
      </Form>
      <TableFetchingBar active={load.showBar} />
      <Scrollbar>
        <Table aria-busy={load.showBar} sx={{ minWidth: 960, fontVariantNumeric: 'tabular-nums' }}>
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
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDateTime(row.created_at)}</TableCell>
                    <TableCell onClick={(event) => event.stopPropagation()}>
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
                      <Typography
                        variant="caption"
                        component="div"
                        sx={{ color: 'text.secondary' }}
                      >
                        <span dir="ltr">
                          {row.country_code} · {fNumber(row.face_value)} {row.currency_code} ×{' '}
                          {row.quantity}
                        </span>
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fUsdt(row.discount_usdt)}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <PriceBreakdown row={row} />
                    </TableCell>
                    <TableCell>
                      <StatusChip status={row.status_type} />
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
  );
};
