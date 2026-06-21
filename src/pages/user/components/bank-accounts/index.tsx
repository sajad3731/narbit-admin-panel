import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchBankAccounts,
  MappedSearchBankAccountsInput,
} from '@/domains/bank-account/mappers/search-bank-account.mapper';

import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Table, Paper, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { bankAccountsSearchConfig } from '@/configs/search-configs';
import { useSearchBankAccounts } from '@/domains/bank-account/hooks/useSearchBankAccounts';

import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from '@/components/table';

import { useAuthContext } from '@/auth/context/use-auth-context';

import { SearchForm } from './table/search-form';
import { AddBankAccountModal } from './add-account-modal';
import { BankAccountsTableRow } from './table/bank-accounts-table-row';
import { getFormSchema, defaultValues, type FormValues } from './table/schema';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

export const BankAccounts: FC = () => {
  const [openModal, setOpenModal] = useState(false);
  const { t } = useTranslate('common');

  const { id: userId } = useParams();

  const { user: admin } = useAuthContext();

  const table = useTable({
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchBankAccountsInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['bank'],
    searchConfig: bankAccountsSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchBankAccounts({ userId, ...params });
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchBankAccounts | ''>[] = [
    { label: t('row') },
    { label: t('bank'), id: 'bankFaName' },
    { label: t('sheba-number'), id: 'sheba' },
    { label: t('card-number'), id: 'cardNumber' },
    { label: t('account-number'), id: 'accountNumber' },
    { label: t('maker'), id: 'createdByAdmin' },
  ];

  return (
    <>
      <Paper className="ss02">
        <Form methods={methods}>
          <SearchForm onCreate={() => setOpenModal(true)} />
        </Form>
        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              rowCount={rows.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
            />

            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <BankAccountsTableRow
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      key={row.id}
                      row={row}
                      user={admin}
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
      </Paper>
      <AddBankAccountModal
        userId={userId!}
        open={Boolean(userId && openModal)}
        onClose={() => setOpenModal(false)}
      />
    </>
  );
};
