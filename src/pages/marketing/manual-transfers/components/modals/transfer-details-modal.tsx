import type { MappedSearchManualTransferRecipientsInput } from '@/domains/marketing/hooks/useSearchManualTransferRecipients';
import type { TableHeadCellProps } from '@/components/table';
import type { TransferRecipientsFormValues } from '../../schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import {
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { toJalali } from '@/utils/date';
import { fullNameCreator } from '@/utils/string';

import { useTranslate } from '@/locales';

import { searchConfig } from '@/configs/search-configs';
import { useManualTransfer } from '@/domains/marketing/hooks/useManualTransfer';
import { useSearchManualTransferRecipients } from '@/domains/marketing/hooks/useSearchManualTransferRecipients';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { useRoles } from '@/auth/context/use-roles';
import { PERM } from '@/auth/permissions.generated';
import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import { ShowCurrency } from '@/components/show-currency';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';
import { TChip } from '@/components/translated-chip';
import { ManualTransferAudienceChipMapper, ManualTransferTypeChipMapper } from '@/constants/chips';

import { getTransferRecipientsSchema, transferRecipientsDefaults } from '../../schema';

// ----------------------------------------------------------------------

const SummaryItem: FC<{ label: string; loading?: boolean; children: React.ReactNode }> = ({
  label,
  loading,
  children,
}) => (
  <Grid size={{ xs: 6, sm: 4 }}>
    <Stack direction="column" sx={{ gap: 0.25 }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      {loading ? (
        <Skeleton variant="text" width={90} />
      ) : typeof children === 'string' ? (
        <Typography variant="subtitle2">{children || '-'}</Typography>
      ) : (
        children
      )}
    </Stack>
  </Grid>
);

// ----------------------------------------------------------------------

interface TransferDetailsModalProps {
  open: boolean;
  onClose: () => void;
  manualTransferId: string | null;
}

// ----------------------------------------------------------------------

/**
 * One transfer, with the accounts it actually paid. The recipient rows carry an
 * amount but no currency of their own, so the transfer's own currency meta is
 * what their precision is read from.
 */
export const TransferDetailsModal: FC<TransferDetailsModalProps> = ({
  open,
  onClose,
  manualTransferId,
}) => {
  const { t } = useTranslate('common');

  const table = useTable({ defaultRowsPerPage: 10 });

  const { can } = useRoles();
  // Reading the transfer and reading who it paid are two permissions: without
  // the second one the section is not rendered, and nothing is asked for.
  const canReadRecipients = can(PERM.marketingSearchManualTransferRecipients);

  const methods = useForm<TransferRecipientsFormValues>({
    resolver: zodResolver(getTransferRecipientsSchema(t) as any),
    defaultValues: transferRecipientsDefaults,
  });

  // Each opening starts from an empty box — the previous transfer's search would
  // otherwise filter a list it has nothing to do with.
  useEffect(() => {
    if (open) methods.reset(transferRecipientsDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const params = useTableSearchParams<
    MappedSearchManualTransferRecipientsInput,
    TransferRecipientsFormValues
  >({
    control: methods.control,
    searchField: 'search',
    searchConfig,
    table,
  });

  const { data: transfer, isFetching: isTransferLoading } = useManualTransfer(
    open ? manualTransferId : null
  );

  const { data: recipients, isFetching: areRecipientsLoading } = useSearchManualTransferRecipients(
    open && canReadRecipients ? manualTransferId : null,
    params,
    transfer?.currency_type,
    transfer?.currency_type_meta
  );

  const rows = recipients?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps[] = [
    { label: t('row') },
    { label: t('user') },
    { label: t('amount') },
    { label: t('date') },
  ];

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>{t('manual-transfer.details-title')}</DialogTitle>
      <DialogContent className="ss02">
        <Stack sx={{ gap: 2, pt: 1 }}>
          <Grid container spacing={2}>
            <SummaryItem label={t('manual-transfer.transfer-title')} loading={isTransferLoading}>
              {transfer?.title ?? ''}
            </SummaryItem>
            <SummaryItem label={t('manual-transfer.transfer-type')} loading={isTransferLoading}>
              {transfer ? (
                <Stack direction="row">
                  <TChip {...ManualTransferTypeChipMapper[transfer.manual_transfer_type]} />
                </Stack>
              ) : (
                ''
              )}
            </SummaryItem>
            <SummaryItem label={t('manual-transfer.audience-type')} loading={isTransferLoading}>
              {transfer ? (
                <Stack direction="row">
                  <TChip {...ManualTransferAudienceChipMapper[transfer.audience_type]} />
                </Stack>
              ) : (
                ''
              )}
            </SummaryItem>
            <SummaryItem label={t('manual-transfer.sender')} loading={isTransferLoading}>
              {`${fullNameCreator(transfer?.sender.first_name, transfer?.sender.last_name)} ${
                transfer?.sender.phone_number ?? ''
              }`.trim()}
            </SummaryItem>
            <SummaryItem
              label={t('manual-transfer.amount-per-recipient')}
              loading={isTransferLoading}
            >
              <ShowCurrency
                value={transfer?.amount_per_recipient}
                currencyType={transfer?.currency_type}
                stackProps={{ sx: { justifyContent: 'flex-start' } }}
              />
            </SummaryItem>
            <SummaryItem label={t('manual-transfer.recipient-count')} loading={isTransferLoading}>
              {String(transfer?.recipient_count ?? '')}
            </SummaryItem>
            <SummaryItem label={t('manual-transfer.total-amount')} loading={isTransferLoading}>
              <ShowCurrency
                value={transfer?.total_amount}
                currencyType={transfer?.currency_type}
                stackProps={{ sx: { justifyContent: 'flex-start' } }}
              />
            </SummaryItem>
            <SummaryItem label={t('manual-transfer.notification')} loading={isTransferLoading}>
              {transfer?.notification_type
                ? t(`notification-types.${transfer.notification_type}`)
                : t('not-active')}
            </SummaryItem>
            <SummaryItem label={t('manual-transfer.created-by')} loading={isTransferLoading}>
              {transfer?.created_by_admin ?? ''}
            </SummaryItem>
            {!!transfer?.description && (
              <Grid size={12}>
                <Stack direction="column" sx={{ gap: 0.25 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t('manual-transfer.description')}
                  </Typography>
                  <Typography variant="body2">{transfer.description}</Typography>
                </Stack>
              </Grid>
            )}
          </Grid>

          {/* A role that may read the transfer but not who it paid still gets
              the summary above — only this section goes. */}
          {canReadRecipients && (
            <>
              <Divider sx={{ mb: 2 }} />

              <Typography variant="subtitle1">{t('manual-transfer.recipients')}</Typography>

              <Form methods={methods}>
                <Field.Text
                  fullWidth
                  name="search"
                  label={t('manual-transfer.recipients-search')}
                  placeholder={t('search-for-a-name-or-contact-number')}
                />
              </Form>

              <Scrollbar>
                <Table size="small" sx={{ minWidth: 560 }}>
                  <TableHeadCustom headCells={TABLE_HEAD} />
                  <TableBody>
                    {areRecipientsLoading ? (
                      <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
                    ) : (
                      <>
                        {rows.map((row, index) => (
                          <TableRow key={row.id} hover>
                            <TableCell>{table.page * table.rowsPerPage + index + 1}</TableCell>
                            <TableCell>
                              <Stack direction="column">
                                <Typography variant="body2">
                                  {fullNameCreator(row.first_name, row.last_name)}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                  {row.phone_number}
                                </Typography>
                              </Stack>
                            </TableCell>
                            <TableCell>
                              <ShowCurrency
                                value={row.amount}
                                currencyType={transfer?.currency_type}
                                stackProps={{ sx: { justifyContent: 'flex-start' } }}
                              />
                            </TableCell>
                            <TableCell>{toJalali(row.created_at, 'YYYY/MM/DD HH:mm')}</TableCell>
                          </TableRow>
                        ))}
                        <TableNoData notFound={!rows.length} />
                      </>
                    )}
                  </TableBody>
                </Table>
              </Scrollbar>

              <TablePaginationCustom
                page={table.page}
                count={recipients?.total_count || 0}
                rowsPerPage={table.rowsPerPage}
                onPageChange={table.onChangePage}
                onRowsPerPageChange={table.onChangeRowsPerPage}
              />
            </>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
