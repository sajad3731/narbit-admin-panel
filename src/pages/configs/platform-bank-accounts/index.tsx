import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchPlatformBankAccounts,
  MappedSearchPlatformBankAccountsInput,
} from '@/domains/configs/platform-bank-accounts/mappers/search-platform-bank-accounts.mapper';

import { type FC, useMemo, useState } from 'react';

import { Paper, Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useSearchPlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/hooks/useSearchPlatformBankAccounts';
import { PlatformAccountBalances } from './components/balances/account-balances';
import { CreatePlatformBankAccountModal } from './components/modal/create-modal';
import { SearchForm } from './components/table/search-form';
import { PlatformBankAccountsTableRow } from './components/table/table-row';

// ------------------------------------------------------------ //

export const PlatformBankAccountConfigs: FC = () => {
  // =============== STATES =============== //
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== PARAMS =============== //
  const params = useMemo<MappedSearchPlatformBankAccountsInput>(
    () => ({ page: table.page, rowsPerPage: table.rowsPerPage }),
    [table.page, table.rowsPerPage]
  );

  const { data, isFetching } = useSearchPlatformBankAccounts(params);

  // =============== TABLE DATA =============== //
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchPlatformBankAccounts>[] = [
    { label: t('row') },
    { label: t('bank') },
    { label: t('account-name') },
    { label: t('account-number') },
    { label: t('sheba-number') },
    { label: t('card-number') },
    { label: t('transfer-type') },
    { label: t('transfer-method') },
    { label: t('fiat-provider-type') },
    { label: t('status') },
    { label: t('automated') },
    { label: t('default') },
    { label: t('by') },
    { label: t('date') },
  ];

  return (
    <>
      <PlatformAccountBalances />

      <Paper>
        <SearchForm onCreate={() => setShowCreateModal(true)} />

        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1200 }}>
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
                    <PlatformBankAccountsTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onRowAction={() => {
                        setShowCreateModal(true);
                        setSelectedRow(row.id);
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

        <CreatePlatformBankAccountModal
          open={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            setSelectedRow(null);
          }}
          id={selectedRow}
        />
      </Paper>
    </>
  );
};
