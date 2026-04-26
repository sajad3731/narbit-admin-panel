import type { FC } from 'react';
import type { OTCTradeStatusType } from 'src/api/generated/api';
import type { UserOtcTradesRow } from 'src/domains/otc/hooks/useUserOtcTrades';

import { Chip, Button, TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type TomanDepositTableRowProps = {
  rowNumber: number;
  row: UserOtcTradesRow;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const TomanDepositTableRow: FC<TomanDepositTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  const userStatusMapper: Record<OTCTradeStatusType, React.JSX.Element> = {
    INITIAL: <Chip label={t('trade-status.initial')} variant="soft" color="info" />,
    SENT: <Chip label={t('trade-status.sent')} variant="soft" color="warning" />,
    COMPLETED: <Chip label={t('trade-status.complete')} variant="soft" color="success" />,
    INCOMPLETE: <Chip label={t('trade-status.incomplete')} variant="soft" color="error" />,
  };

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="center">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* paymentCurrency */}
      <TableCell align="center">
        <Typography variant="body2" noWrap>
          {row.paymentCurrency || '-'}
        </Typography>
      </TableCell>

      {/* paymentAmount*/}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr">
          {row.paymentAmount}
        </Typography>
      </TableCell>

      {/* receivedCurrency */}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr">
          {row.receivedCurrency || '-'}
        </Typography>
      </TableCell>

      {/* receivedAmount */}
      <TableCell align="center">
        <Typography variant="body2">{row.receivedAmount}</Typography>
      </TableCell>

      {/* unitPrice */}
      <TableCell align="center">
        <Typography variant="body2">{row.unitPrice}</Typography>
      </TableCell>

      {/* status */}
      <TableCell align="center">{userStatusMapper[row.status]}</TableCell>

      {/* date */}
      <TableCell align="center">
        <Typography variant="body2">{row.date}</Typography>
      </TableCell>

      <TableCell align="center">
        <Button variant="soft" color="info" onClick={() => {}}>
          {t('transaction-link')}
        </Button>
      </TableCell>
    </TableRow>
  );
};
