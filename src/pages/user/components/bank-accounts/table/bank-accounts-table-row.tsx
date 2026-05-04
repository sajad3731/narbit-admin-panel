import type { FC } from 'react';
import type { KeycloakUserType } from 'src/types/keycloak.types';
import type { MappedSearchBankAccounts } from 'src/domains/bank-account/mappers/search-bank-account.mapper';

import { Box, Stack, TableRow, TableCell, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type BankAccountsTableRowProps = {
  rowNumber: number;
  row: MappedSearchBankAccounts;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
  user?: KeycloakUserType | null;
};

export const BankAccountsTableRow: FC<BankAccountsTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
  user,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* bank */}
      <TableCell align="left">
        <Stack direction="row" gap={1} alignItems="center">
          <Box sx={{ width: 24, height: 24 }}>
            {row.logoUrl && <img src={row.logoUrl} style={{ width: '100%', height: '100%' }} />}
          </Box>
          {/* <Tooltip title={row.bankFaName}> */}
          <Typography variant="body2" noWrap>
            {row.bankFaName || t('unknown')}
          </Typography>
          {/* </Tooltip> */}
        </Stack>
      </TableCell>

      {/* sheba-number */}
      <TableCell align="left">
        {/* <Tooltip title={row.sheba}> */}
        <Typography
          variant="body2"
          noWrap
          maxWidth={177}
          textOverflow="ellipsis"
          sx={{ direction: 'ltr' }}
        >
          {row.sheba}
        </Typography>
        {/* </Tooltip> */}
      </TableCell>

      {/* card-number */}
      <TableCell align="left">
        {/* <Tooltip title={row.cardNumber}> */}
        <Typography
          variant="body2"
          noWrap
          maxWidth={177}
          textOverflow="ellipsis"
          sx={{ direction: 'ltr' }}
        >
          {row.cardNumber}
        </Typography>
        {/* </Tooltip> */}
      </TableCell>

      {/* account-number */}
      <TableCell align="left">
        {/* <Tooltip title={row.accountNumber}> */}
        <Typography
          variant="body2"
          noWrap
          maxWidth={177}
          textOverflow="ellipsis"
          sx={{ direction: 'ltr' }}
        >
          {row.accountNumber}
        </Typography>
        {/* </Tooltip> */}
      </TableCell>

      {/* maker */}
      <TableCell align="left">
        <Typography variant="body2">{row.createdByAdmin ? user?.name : t('user')}</Typography>
      </TableCell>
    </TableRow>
  );
};
