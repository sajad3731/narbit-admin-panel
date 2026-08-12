import type { SearchWithdrawsSortColumnsType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchCryptoWithdrawalsInput } from '@/domains/crypto/mappers/search-crypto-withdrawals.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useNetworkCurrencyConfigsById } from '@/domains/configs/network-currencies/hooks/useNetworkCurrencyConfigsById';
import { useSearchCryptoWithdrawals } from '@/domains/crypto/hooks/useSearchCryptoWithdrawals';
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

import { cryptoWithdrawalsSearchConfig } from '@/configs/search-configs';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { WithdrawModals, type WithdrawModalStep } from './modal';
import { ManualEntryModal } from './modal/manual-entry';
import { defaultValues, getFormSchema } from './schema';
import { SearchForm } from './table/search-form';
import { CryptoWithdrawTableRow } from './table/table-row';

export const CryptoWithdraw: FC = () => {
  // =============== STATES =============== //
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [modalStep, setModalStep] = useState<WithdrawModalStep | null>(null);
  // The manual entry belongs to no row — it stands on its own.
  const [manualEntryOpen, setManualEntryOpen] = useState(false);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'updated_at',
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
  const params = useTableSearchParams<MappedSearchCryptoWithdrawalsInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['status_type'],
    searchConfig: cryptoWithdrawalsSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchCryptoWithdrawals(params);
  const rows = data?.rows ?? [];

  // The rows name their network by uuid; the configs that carry the name are
  // read once for the whole table.
  const networkConfigsById = useNetworkCurrencyConfigsById();

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<SearchWithdrawsSortColumnsType>[] = [
    { label: t('row') },
    { label: t('name') },
    { label: t('withdraw-currency') },
    { label: t('fee') },
    { label: t('final-amount'), id: 'amount' },
    { label: t('network') },
    { label: t('creation-date'), id: 'created_at' },
    { label: t('update-date'), id: 'updated_at' },
    { label: t('status') },
    { label: t('action') },
  ];

  const closeModal = () => {
    setModalStep(null);
    setSelectedRow(null);
  };

  return (
    <>
      <Form methods={methods}>
        <SearchForm onManualEntry={() => setManualEntryOpen(true)} />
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
                  <CryptoWithdrawTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    networkLabel={
                      networkConfigsById[row.network_currency_config_uuid]?.networkLabel
                    }
                    onDetails={() => {
                      setSelectedRow(row.id);
                      setModalStep('DETAILS');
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
      <WithdrawModals
        id={selectedRow}
        step={modalStep}
        onStep={setModalStep}
        onClose={closeModal}
      />
      <ManualEntryModal open={manualEntryOpen} onClose={() => setManualEntryOpen(false)} />
    </>
  );
};
