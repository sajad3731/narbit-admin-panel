import type { FC } from 'react';
import type { ChipProps } from '@mui/material';
import type { KYCRequestStatusType } from 'src/api/generated/api';
import type { MappedSearchKyc } from 'src/domains/kyc/mappers/search-kyc.mapper';

import { Box, Stack, Button, TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type AccountToAccountTableRowProps = {
  rowNumber: number;
  row: MappedSearchKyc;
  selected?: boolean;
  onRowAction?: () => void;
  onPaymentConfirmation?: () => void;
  onDepositSlip?: () => void;
  onRefund?: () => void;
};

export const AccountToAccountTableRow: FC<AccountToAccountTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
  onPaymentConfirmation,
  onDepositSlip,
  onRefund,
}) => {
  const { t } = useTranslate('common');

  const financialStatusMapper: Record<
    KYCRequestStatusType,
    { color: ChipProps['color']; label: string }
  > = {
    APPROVED: { color: 'success', label: t('kyc-document-type.approved') },
    PENDING: { color: 'warning', label: t('kyc-document-type.pending') },
    REJECTED: { color: 'error', label: t('kyc-document-type.rejected') },
    SUBMITTED: { color: 'black', label: t('kyc-document-type.submitted') },
    UNDER_REVIEW: { color: 'info', label: t('kyc-document-type.under-review') },
  };

  const actionButtonRender = () => (
    <Stack direction="column" gap={0.5}>
      <Button
        size="small"
        sx={{ padding: 0, fontWeight: 'medium' }}
        variant="soft"
        color="info"
        onClick={onPaymentConfirmation}
      >
        {t('payment-confirmation')}
      </Button>
      <Button
        size="small"
        sx={{ padding: 0, fontWeight: 'medium' }}
        variant="soft"
        color="info"
        onClick={onDepositSlip}
      >
        {t('deposit-slip')}
      </Button>
      <Button
        size="small"
        sx={{ padding: 0, fontWeight: 'medium' }}
        variant="soft"
        color="info"
        onClick={onRefund}
      >
        {t('refund')}
      </Button>
    </Stack>
  );

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* name */}
      <TableCell align="left">
        <Typography variant="body2">{row.fullName}</Typography>
      </TableCell>
      {/* bank */}
      <TableCell align="left">
        <Stack direction="row" gap={1} alignItems="center">
          <Box sx={{ width: 24, height: 24 }}>
            <img style={{ width: '100%', height: '100%' }} />
          </Box>
          <Typography variant="body2" />
        </Stack>
      </TableCell>
      {/* sheba */}
      <TableCell align="left">
        <Typography variant="body2" />
      </TableCell>
      {/* status */}
      <TableCell align="left">{/* {financialStatusMapper[row.status]} */}</TableCell>
      {/* deposit-amount */}
      <TableCell align="left">
        <Typography variant="body2">{/* {fThousandSeparator(row.depositAmount)} */}</Typography>
      </TableCell>
      {/* deposit-type */}
      <TableCell align="left">
        <Typography variant="body2" />
      </TableCell>
      {/* ref-id */}
      <TableCell align="left">
        <Typography variant="body2" />
      </TableCell>
      {/* tracking-code */}
      <TableCell align="left">
        <Typography variant="body2" />
      </TableCell>
      {/* creation-date */}
      <TableCell align="left">
        {/* <Typography variant="body2">{toJalali(row?.createAt)}</Typography> */}
      </TableCell>
      {/* update */}
      <TableCell align="left">
        {/* <Typography variant="body2">{toJalali(row?.createAt)}</Typography> */}
      </TableCell>
      {/* action */}
      <TableCell>{actionButtonRender()}</TableCell>
    </TableRow>
  );
};
