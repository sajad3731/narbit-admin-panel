import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchMarketConfigs } from '@/domains/configs/markets/mappers/search-market-configs.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useSearchAppConfigs } from '@/domains/configs/app/hooks/useSearchAppConfigs';
import type { MappedSearchAppConfigsInput } from '@/domains/configs/app/mappers/search-app-configs.mapper';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { CreateAppConfigModal } from './components/modal/create-modal';
import { SearchForm } from './components/table/search-form';
import { AppConfigsTableRow } from './components/table/table-row';
import { defaultValues, getFormSchema } from './schema';

// ------------------------------------------------------------ //

const AppConfigs: FC = () => {
  // =============== STATES =============== //
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  // Holds the uuid of the row being edited; `null` means we are creating a new
  // config. Both flows share the same modal and the same create API.
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

  const openCreate = () => {
    setSelectedRow(null);
    setModalOpen(true);
  };

  const openEdit = (id: string) => {
    setSelectedRow(id);
    setModalOpen(true);
  };

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== TABLE DATA =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onBlur',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchAppConfigsInput, FormValues>({
    control: methods.control,
    table,
  });

  const { data, isFetching } = useSearchAppConfigs(params);

  // =============== TABLE DATA =============== //
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchMarketConfigs>[] = [
    { label: t('row') },
    { label: t('required-version'), align: 'center' },
    { label: t('required-description'), align: 'center' },
    { label: t('optional-version'), align: 'center' },
    { label: t('optional-description'), align: 'center' },
    { label: t('web-version'), align: 'center' },
    { label: t('by'), align: 'center' },
    { label: t('date'), align: 'center' },
    { label: t('action'), align: 'center' },
  ];

  return (
    <Paper>
      <Form methods={methods}>
        <SearchForm onCreate={openCreate} />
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
                  <AppConfigsTableRow
                    key={row.app_config_uuid}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onRowAction={() => openEdit(row.app_config_uuid)}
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

      <CreateAppConfigModal
        id={selectedRow}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
        }}
      />
    </Paper>
  );
};

export default AppConfigs;
