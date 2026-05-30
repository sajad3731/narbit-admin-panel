import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchMarketConfigs,
  MappedSearchMarketConfigsInput,
} from 'src/domains/configs/markets/mappers/search-market-configs.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Table, TableBody } from '@mui/material';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { useSearchMarketConfigs } from 'src/domains/configs/markets/hooks/useSearchMarketConfigs';
import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form/form-provider';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from 'src/components/table';

import { marketConfigsSearchConfig } from 'src/configs/search-configs';
import { useTableSearchParams } from 'src/hooks/use-table-search-params';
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
    searchField: 'search',
    filterFields: ['status'],
    searchConfig: marketConfigsSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchMarketConfigs(params);

  // =============== TABLE DATA =============== //
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchMarketConfigs>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('basic-market') },
    { label: t('market-type') },
    { label: t('spread') },
    { label: t('status') },
    { label: t('action') },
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
                    onRowAction={() => {
                      push(paths.configs.markets.edit.replace(':id', row.id));
                    }}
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
