import type { TableHeadCellProps } from '@/components/table';
import type { MappedIdentifiedDeposit } from '@/domains/identified-deposits/mappers/search-identified-deposits.mapper';

import { type FC, useState } from 'react';

import { Table, TableBody } from '@mui/material';

import { useBankAccountsConfigs } from '@/domains/bank-account/hooks/useBankAccountsConfigs';
import { useSearchIdentifiedDeposits } from '@/domains/identified-deposits/hooks/useSearchIdentifiedDeposits';
import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

import { RefundModal } from './modal/refund';
import { ReviewModal } from './modal/review';
import { UnassignedPaymentsTableRow } from './table/table-row';

// ------------------------------------------------------------ //

type ModalType = 'REVIEW' | 'REFUND';

export const UnassignedPayments: FC = () => {
  // =============== STATES =============== //
  const [selectedRow, setSelectedRow] = useState<MappedIdentifiedDeposit | null>(null);
  const [modalType, setModalType] = useState<ModalType | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { can } = useRoles();
  const table = useTable({ defaultRowsPerPage: 10 });

  // The deposit goes to whoever owns the sender's bank account, so without
  // that lookup the assignment can never be submitted. The owner's profile only
  // supplies their name.
  const canAssign = can(PERM.fiatAssignIdentifiedDeposit) && can(PERM.userSearchBankAccounts);
  const canReadOwner = can(PERM.userGetUser);
  const canRefund = can(PERM.fiatRefundIdentifiedDeposit);

  // =============== TABLE DATA =============== //
  const { data, isFetching } = useSearchIdentifiedDeposits({
    page: table.page,
    rowsPerPage: table.rowsPerPage,
    status_type: 'UNASSIGNED',
  });

  const { data: banks } = useBankAccountsConfigs();

  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedIdentifiedDeposit>[] = [
    { label: t('row') },
    { label: t('bank') },
    { label: t('sheba') },
    { label: t('status') },
    { label: t('deposit-amount') },
    { label: t('created-at') },
    { label: t('update') },
    { label: t('action') },
  ];

  const closeModal = () => {
    setModalType(null);
    setSelectedRow(null);
  };

  const backToReview = () => setModalType('REVIEW');

  return (
    <>
      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
          <TableHeadCustom headCells={TABLE_HEAD} rowCount={rows.length} />
          <TableBody>
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row, index) => (
                  <UnassignedPaymentsTableRow
                    key={row.id}
                    row={row}
                    banks={banks}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onReview={
                      canAssign || canRefund
                        ? () => {
                            setSelectedRow(row);
                            setModalType('REVIEW');
                          }
                        : undefined
                    }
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
      <ReviewModal
        row={modalType === 'REVIEW' ? selectedRow : null}
        onClose={closeModal}
        onRefund={canRefund ? () => setModalType('REFUND') : undefined}
        canAssign={canAssign}
        canReadOwner={canReadOwner}
      />
      <RefundModal
        row={modalType === 'REFUND' ? selectedRow : null}
        onClose={closeModal}
        onBack={backToReview}
      />
    </>
  );
};
