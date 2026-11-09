import type { CardServiceSearchCardServiceQueueParams } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import {
  Alert,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useUserGiftCardOrders } from '@/domains/gift-cards/hooks/useQueue';
import { useTranslate } from '@/locales';
import { StatusChip } from '@/pages/gift-cards/components/status-chip';
import {
  getTableLoadState,
  staleBodySx,
  TableFetchingBar,
} from '@/pages/gift-cards/components/table-fetching';
import { fDateTime, fUsdt, orderPath, toSearchParams } from '@/pages/gift-cards/utils';
import { RouterLink } from '@/routes/components';
import { useParams, useRouter } from '@/routes/hooks';
import { fNumber } from '@/utils/number';

// ----------------------------------------------------------------------

/** Every gift card order this user placed, newest first, each opening its order page. */
export const GiftCardOrders: FC = () => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const { id: userId } = useParams();

  const table = useTable({
    defaultRowsPerPage: 10,
    defaultOrderBy: 'CREATED_AT',
    defaultOrder: 'desc',
  });

  const query = useUserGiftCardOrders(
    userId,
    toSearchParams({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      order: table.order,
      orderBy: table.orderBy,
    }) as CardServiceSearchCardServiceQueueParams
  );
  const { data, filtered } = query;
  const load = getTableLoadState(query);

  // Rows from an unfiltered search belong to other users: never show them here.
  const rows = filtered ? (data?.items ?? []) : [];

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('gift-card.fields.order-number') },
    { label: t('gift-card.fields.created-at'), id: 'CREATED_AT' },
    { label: t('gift-card.fields.item') },
    { label: t('gift-card.fields.quantity'), align: 'center' },
    { label: t('gift-card.fields.total'), id: 'TOTAL_USDT' },
    { label: t('gift-card.fields.status') },
    { label: t('gift-card.fields.assigned-admin') },
  ];

  if (!filtered) {
    return <Alert severity="warning">{t('gift-card.user-orders.unsupported')}</Alert>;
  }

  return (
    <Paper className="ss02">
      <TableFetchingBar active={load.showBar} />
      <Scrollbar>
        <Table aria-busy={load.showBar} sx={{ minWidth: 900, fontVariantNumeric: 'tabular-nums' }}>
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
                          {row.country_code} · {fNumber(row.face_value)} {row.currency_code}
                        </span>
                      </Typography>
                    </TableCell>
                    <TableCell align="center">{row.quantity}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fUsdt(row.total_usdt)}</TableCell>
                    <TableCell>
                      <StatusChip status={row.status_type} />
                    </TableCell>
                    <TableCell>{row.assigned_admin ?? '-'}</TableCell>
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
