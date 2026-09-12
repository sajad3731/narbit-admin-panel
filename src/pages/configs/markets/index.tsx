import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchMarketConfigs,
  MappedSearchMarketConfigsInput,
} from '@/domains/configs/markets/mappers/search-market-configs.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Table, TableBody } from '@mui/material';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { useSearchMarketConfigs } from '@/domains/configs/markets/hooks/useSearchMarketConfigs';
import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { MARKET_EDIT_PERMS } from './permissions';
import { CreateMarketConfigModal } from './components/modal/create-modal';
import { SearchForm } from './components/table/search-form';
import { MarketConfigsTableRow } from './components/table/table-row';
import { defaultValues, getFormSchema } from './schema';

// ------------------------------------------------------------ //

const MarketsConfigs: FC = () => {
  // =============== STATES =============== //
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { canAll } = useRoles();

  // The row is the entry point to the edit wizard, which writes the market
  // config and its provision — so it only leads anywhere for a role that can
  // complete both. The table itself stays readable.
  const canEditMarket = canAll(MARKET_EDIT_PERMS);
  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });
  const { push } = useRouter();

  // =============== TABLE DATA =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onBlur',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchMarketConfigsInput, FormValues>({
    control: methods.control,
    filterFields: ['status', 'baseCurrency'],
    table,
  });

  const { data, isFetching } = useSearchMarketConfigs(params);

  // =============== TABLE DATA =============== //
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchMarketConfigs>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('basic-market') },
    { label: t('market-type'), align: 'center' },
    { label: t('spread'), align: 'center' },
    { label: t('status'), align: 'center' },
  ];

  return (
    <Paper>
      <Form methods={methods}>
        <SearchForm onCreate={() => setShowCreateModal(true)} />
      </Form>

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
          <TableHeadCustom
            headCells={TABLE_HEAD}
            rowCount={rows.length}
            numSelected={table.selected.length}
          />
          <TableBody>
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row, index) => (
                  <MarketConfigsTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onRowAction={
                      canEditMarket
                        ? () => {
                            push(paths.configs.markets.edit.replace(':id', row.id));
                          }
                        : undefined
                    }
                  />
                ))}
                <TableNoData notFound={!rows.length} />
              </>
            )}
          </TableBody>
        </Table>
      </Scrollbar>

      <TablePaginationCustom
        page={table.page}
        count={data?.total || 0}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
      <CreateMarketConfigModal
        open={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
        }}
      />
    </Paper>
  );
};

export default MarketsConfigs;
