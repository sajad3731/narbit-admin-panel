import type { FormValues } from './schema';
import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchMarketConfigs,
  MappedSearchMarketConfigsInput,
} from 'src/domains/configs/markets/mappers/search-market-configs.mapper';

import { type FC, useMemo, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Paper, Table, TableBody } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useSearchMarketConfigs } from 'src/domains/configs/markets/hooks/useSearchMarketConfigs';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { defaultValues, getFormSchema } from './schema';
import { SearchForm } from './components/table/search-form';
import { MarketConfigsTableRow } from './components/table/table-row';
import { CreateMarketConfigModal } from './components/modal/create-modal';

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

  const search = useWatch({ control: methods.control, name: 'search' });
  const status = useWatch({ control: methods.control, name: 'status' });

  const debouncedSearch = useDebounce(search!, 500);

  const rawParams = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      status,
      baseCurrency: debouncedSearch,
    }),
    [table.page, table.rowsPerPage, status, debouncedSearch]
  );

  const params: MappedSearchMarketConfigsInput = useMemo(
    () => cleanEmptyParams(rawParams),
    [rawParams]
  );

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
