import type { FC } from 'react';
import type { OTCTradeStatusType } from 'src/api/generated/api';
import type { UserOtcTradesRow } from 'src/domains/otc/hooks/useUserOtcTrades';

import { ChevronLeft } from 'lucide-react';

import { Chip, TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type TradesTableRowProps = {
  rowNumber: number;
  row: UserOtcTradesRow;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
};

export const TradesTableRow: FC<TradesTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  // const menuActions = usePopover();
  // const confirmDialog = useBoolean();

  // const renderMenuActions = () => (
  //   <CustomPopover
  //     open={menuActions.open}
  //     anchorEl={menuActions.anchorEl}
  //     onClose={menuActions.onClose}
  //     slotProps={{ arrow: { placement: 'right-top' } }}
  //   >
  //     <MenuList>
  //       <li>
  //         <MenuItem component={RouterLink} href={editHref} onClick={() => menuActions.onClose()}>
  //           <Iconify icon="solar:pen-bold" />
  //           Edit
  //         </MenuItem>
  //       </li>

  //       <MenuItem
  //         onClick={() => {
  //           confirmDialog.onTrue();
  //           menuActions.onClose();
  //         }}
  //         sx={{ color: 'error.main' }}
  //       >
  //         <Iconify icon="solar:trash-bin-trash-bold" />
  //         Delete
  //       </MenuItem>
  //     </MenuList>
  //   </CustomPopover>
  // );

  // const renderConfirmDialog = () => (
  //   <ConfirmDialog
  //     open={confirmDialog.value}
  //     onClose={confirmDialog.onFalse}
  //     title="Delete"
  //     content="Are you sure want to delete?"
  //     action={
  //       <Button variant="contained" color="error" onClick={onDeleteRow}>
  //         Delete
  //       </Button>
  //     }
  //   />
  // );

  console.log(row.status);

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
      <TableCell align="center">
        <Typography variant="body2">{userStatusMapper[row.status]}</Typography>
      </TableCell>

      {/* date */}
      <TableCell align="center">
        <Typography variant="body2">{row.date}</Typography>
      </TableCell>

      <TableCell align="center">
        <ChevronLeft />
      </TableCell>
    </TableRow>

    // {renderMenuActions()}
    // {renderConfirmDialog()}
  );
};
