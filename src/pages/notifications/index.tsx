import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchKyc,
  MappedSearchKycInput,
} from 'src/domains/kyc/mappers/search-kyc.mapper';

import { type FC } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Paper, Table, TableBody } from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { kycSearchConfig } from 'src/configs/search-configs';
import { useSearchKyc } from 'src/domains/kyc/hooks/useSearchKyc';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { useModalManager } from './components/use-modal-manager';
import { getFormSchema, defaultValues, type FormValues } from './components/table/schema';

// ------------------------------------------------------------ //

const Notifications: FC = () => {
  // =============== STATES =============== //
  const { state: modalState, open: openModal, closeAll: closeAllModals } = useModalManager();

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable();

  // =============== TABLE DATA =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onBlur',
  });

  const search = useWatch({ control: methods.control, name: 'search' });

  const debouncedSearch = useDebounce(search!, 1000);

  const detectedSearch = useSearchDetector<keyof MappedSearchKycInput>(
    debouncedSearch,
    kycSearchConfig
  );

  const { data, isPending, isFetching } = useSearchKyc(
    cleanEmptyParams({
      ...table,
      ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
    })
  );
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchKyc>[] = [
    { label: t('row') },
    { label: t('full-name'), id: 'fullName' },
    { label: t('phone-number'), id: 'phone' },
    { label: t('national-code'), id: 'nationalCode' },
    { label: t('request-date'), id: 'requestDate' },
    { label: t('national-card-image'), id: 'nationalCardFile' },
    { label: t('commitment-image'), id: 'commitmentFile' },
    { label: t('action'), align: 'center' },
  ];

  return (
    <>
      {/* جدول */}
      <Paper>
        <Form methods={methods}>
          <>{/* <SearchForm /> */}</>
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
                  {/* {rows.map((row, index) => (
                    <SearchKycTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                    />
                  ))} */}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>

        <TablePaginationCustom
          page={table.page}
          count={rows.length}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      {/* مدال‌ها */}
    </>
  );
};

export default Notifications;
