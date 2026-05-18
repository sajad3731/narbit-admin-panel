import type { FormValues } from './schema';
import type { TableHeadCellProps } from 'src/components/table';
import type { MappedSearchKycInput } from 'src/domains/kyc/mappers/search-kyc.mapper';

import { type FC, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Table, TableBody } from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useSearchKyc } from 'src/domains/kyc/hooks/useSearchKyc';
import { financialSearchConfig } from 'src/configs/search-configs';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { AcceptModal } from './modal/accept';
import { RejectModal } from './modal/reject';
import { SearchForm } from './table/search-form';
import { defaultValues, getFormSchema } from './schema';
import { AccountToAccountTableRow } from './table/table-row';

// ------------------------------------------------------------ //

const MarketsConfig: FC = () => {
  // =============== STATES =============== //
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [modalType, setModalType] = useState<'ACCEPT' | 'REJECT' | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable();

  // =============== TABLE DATA =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onBlur',
  });

  const search = useWatch({ control: methods.control, name: 'search' });
  const status = useWatch({ control: methods.control, name: 'status' });
  const bank = useWatch({ control: methods.control, name: 'bank' });
  const type = useWatch({ control: methods.control, name: 'type' });

  const debouncedSearch = useDebounce(search!, 1000);

  const detectedSearch = useSearchDetector<keyof MappedSearchKycInput>(
    debouncedSearch,
    financialSearchConfig
  );

  const { data, isPending, isFetching } = useSearchKyc(
    cleanEmptyParams({
      ...table,
      ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
    })
  );
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

  const TABLE_HEAD: TableHeadCellProps<any>[] = [
    { label: t('row') },
    { label: t('name'), id: 'name' },
    { label: t('bank'), id: 'bank' },
    { label: t('sheba'), id: 'sheba' },
    { label: t('status'), id: 'status' },
    { label: t('deposit-amount') },
    { label: t('deposit-type') },
    { label: t('ref-id'), id: 'ref-id' },
    { label: t('tracking-code'), id: 'tracking-code' },
    { label: t('creation-date'), id: 'creation-date' },
    { label: t('update'), id: 'update' },
    { label: t('action') },
  ];

  return (
    <>
      <Form methods={methods}>
        <SearchForm />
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
                  <AccountToAccountTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onPaymentConfirmation={() => {
                      setSelectedRow(row.id);
                      setModalType('ACCEPT');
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

      {/* مدال‌ها */}
      <AcceptModal
        open={modalType === 'ACCEPT'}
        onClose={() => {
          setModalType(null);
          setSelectedRow(null);
        }}
        id={selectedRow}
        onReject={() => {
          setModalType('REJECT');
        }}
      />
      <RejectModal
        open={modalType === 'REJECT'}
        onClose={() => {
          setModalType(null);
          setSelectedRow(null);
        }}
        id={selectedRow}
      />
    </>
  );
};

export default MarketsConfig;
