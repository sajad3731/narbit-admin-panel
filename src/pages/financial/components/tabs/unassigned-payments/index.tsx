import type { TableHeadCellProps } from '@/components/table';
import type { MappedIdentifiedDeposit } from '@/domains/identified-deposits/mappers/search-identified-deposits.mapper';

import { type FC, useState } from 'react';

import { Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';
import { useBankAccountsConfigs } from '@/domains/bank-account/hooks/useBankAccountsConfigs';
import { useSearchIdentifiedDeposits } from '@/domains/identified-deposits/hooks/useSearchIdentifiedDeposits';

import { Scrollbar } from '@/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from '@/components/table';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';

import { AssignModal } from './modal/assign';
import { RefundModal } from './modal/refund';
import { ReviewModal } from './modal/review';
import { UnassignedPaymentsTableRow } from './table/table-row';

// ------------------------------------------------------------ //

type ModalType = 'REVIEW' | 'ASSIGN' | 'REFUND';

export const UnassignedPayments: FC = () => {
  // =============== STATES =============== //
  const [selectedRow, setSelectedRow] = useState<MappedIdentifiedDeposit | null>(null);
  const [modalType, setModalType] = useState<ModalType | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { can } = useRoles();
  const table = useTable({ defaultRowsPerPage: 10 });

  // Picking the user goes through the user search, so without it the
  // assignment can never be submitted.
  const canAssign = can(PERM.fiatAssignIdentifiedDeposit) && can(PERM.userSearchUsers);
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
    { label: t('name') },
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
        onAssign={canAssign ? () => setModalType('ASSIGN') : undefined}
      />
      <AssignModal
        row={modalType === 'ASSIGN' ? selectedRow : null}
        onClose={closeModal}
        onBack={backToReview}
      />
      <RefundModal
        row={modalType === 'REFUND' ? selectedRow : null}
        onClose={closeModal}
        onBack={backToReview}
      />
    </>
  );
};
