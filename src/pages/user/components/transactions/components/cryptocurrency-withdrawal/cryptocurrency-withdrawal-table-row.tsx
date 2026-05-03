import type { FC } from 'react';
import type { OTCTradeStatusType } from 'src/api/generated/api';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { Chip, Button, TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type CryptocurrencyWithdrawalTableRowProps = {
  rowNumber: number;
  row: MappedUserOtcTrades;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const CryptocurrencyWithdrawalTableRow: FC<CryptocurrencyWithdrawalTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  const transactionStatusMapper: Record<OTCTradeStatusType, React.JSX.Element> = {
    INITIAL: <Chip label={t('trade-status.initial')} variant="soft" color="info" />,
    SENT: <Chip label={t('trade-status.sent')} variant="soft" color="warning" />,
    COMPLETED: <Chip label={t('trade-status.complete')} variant="soft" color="success" />,
    INCOMPLETE: <Chip label={t('trade-status.incomplete')} variant="soft" color="error" />,
  };

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* cryptocurrency */}
      <TableCell align="left">
        <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
          {}
        </Typography>
      </TableCell>

      {/* creation*/}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* update */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* amount */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* network */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* fee */}
      <TableCell align="left">{transactionStatusMapper[row.status]}</TableCell>

      {/* source */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* status */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* action */}
      <TableCell align="left">
        <Button variant="soft" color="info" onClick={() => {}}>
          {t('transaction-link')}
        </Button>
      </TableCell>
    </TableRow>
  );
};
