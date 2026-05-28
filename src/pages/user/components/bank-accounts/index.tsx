import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchBankAccounts,
  MappedSearchBankAccountsInput,
} from 'src/domains/bank-account/mappers/search-bank-account.mapper';

import { PlusCircle } from 'lucide-react';
import { type FC, useMemo, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Table, Paper, Button, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { bankAccountsSearchConfig } from 'src/configs/search-configs';
import { useSearchBankAccounts } from 'src/domains/bank-account/hooks/useSearchBankAccounts';

import { Form } from 'src/components/hook-form';
import { Scrollbar } from 'src/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { useAuthContext } from 'src/auth/context/use-auth-context';

import { SearchForm } from './table/search-form';
import { AddBankAccountModal } from './add-account-modal';
import { BankAccountsTableRow } from './table/bank-accounts-table-row';
import { getFormSchema, defaultValues, type FormValues } from './table/schema';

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

  const search = useWatch({ control: methods.control, name: 'search' });
  const bank = useWatch({ control: methods.control, name: 'bank' });
  const debouncedSearch = useDebounce(search, 500);
  const detectedSearch = useSearchDetector<keyof MappedSearchBankAccountsInput>(
    debouncedSearch,
    bankAccountsSearchConfig
  );

  const rawParams = useMemo(
    () =>
      ({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
        userId,
        bankType: bank,
      }) as MappedSearchBankAccountsInput,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table.page, table.rowsPerPage, bank, detectedSearch?.key, detectedSearch?.value]
  );

  const params: MappedSearchBankAccountsInput = useMemo(
    () => cleanEmptyParams(rawParams),
    [rawParams]
  );

  const { data, isFetching, isPending } = useSearchBankAccounts(params);
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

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
      <Paper
        // TODO: need to apply "ss02" class dynamically due to cover font family changes
        className="ss02"
      >
        <Form methods={methods}>
          <SearchForm
            leftSection={
              <Stack
                direction="row"
                alignItems="center"
                justifyContent={{ xs: 'center', sm: 'end' }}
                height="100%"
              >
                <Button
                  startIcon={<PlusCircle size={16} />}
                  onClick={() => setOpenModal(true)}
                  variant="text"
                >
                  {t('add-account')}
                </Button>
              </Stack>
            }
          />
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
              {isLoading ? (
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
