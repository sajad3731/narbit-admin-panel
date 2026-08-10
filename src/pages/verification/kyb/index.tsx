import type { TableHeadCellProps } from '@/components/table';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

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

import { searchConfig } from '@/configs/search-configs';
import { useSearchKyb } from '@/domains/verification/kyb/hooks/useSearchKyb';
import type {
  MappedSearchKyb,
  MappedSearchKybInput,
} from '@/domains/verification/kyb/mappers/search-kyb.mapper';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { KybDocumentsModal } from './components/modal/documents';
import { KybRejectModal } from './components/modal/reject-reason';
import { KybRequestModal } from './components/modal/request';
import type { FormValues } from './components/schema';
import { defaultValues, getFormSchema } from './components/schema';
import { SearchForm } from './components/table/search-form';
import { SearchKybTableRow } from './components/table/search-kyb-table-row';
import { useModalManager } from './components/use-modal-manager';

// ------------------------------------------------------------ //

const KYB: FC = () => {
  // =============== STATES =============== //
  const {
    state: modalState,
    open: openModal,
    openReject,
    closeReject,
    closeAll: closeAllModals,
  } = useModalManager();

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== FORM =============== //

  // Built once per locale — rebuilding the zod schema (dateRange + superRefine)
  // on every render is pure waste.
  const formSchema = useMemo(() => getFormSchema(t), [t]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues,
    mode: 'onBlur',
  });

  // =============== API CALL =============== //
  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchKybInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['status_types', 'created_at_from', 'created_at_to'],
    searchConfig,
    table,
  });

  const { data, isLoading } = useSearchKyb(params);
  const rows = data?.rows ?? [];

  // =============== TABLE DATA =============== //
  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchKyb>[] = [
    { label: t('row') },
    { label: t('company-name') },
    { label: t('representative-name') },
    { label: t('contact-number') },
    { label: t('request-date'), id: 'created_at' },
    { label: t('status'), id: 'status_type' },
  ];

  return (
    <>
      <Stack
        direction="column"
        sx={{
          width: '100%',
          rowGap: 3,
          my: 3,
        }}
      >
        <Typography variant="h4">{t('organizational-accounts')}</Typography>

        <Paper>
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
                      <SearchKybTableRow
                        key={row.id}
                        row={row}
                        rowNumber={table.page * table.rowsPerPage + index + 1}
                        onRowAction={() => openModal('request', row)}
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
            count={data?.total_count || 0}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        </Paper>
      </Stack>

      {/* مدال‌ها — مرحله جاری از وضعیت درخواست خوانده می‌شود، نه از state */}
      <KybRequestModal
        open={modalState.view === 'request'}
        row={modalState.row}
        onClose={closeAllModals}
        onReject={openReject}
        onOpenDocuments={() => openModal('documents')}
      />
      <KybDocumentsModal
        open={modalState.view === 'documents'}
        row={modalState.row}
        onClose={closeAllModals}
        onBack={() => openModal('request')}
      />
      <KybRejectModal
        open={modalState.rejecting}
        row={modalState.row}
        onClose={closeReject}
        onBack={closeReject}
        onRejected={closeAllModals}
      />
    </>
  );
};

export default KYB;
