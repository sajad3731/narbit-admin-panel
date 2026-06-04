import type { FC } from 'react';
import type { MappedSearchBankAccounts } from 'src/domains/bank-account/mappers/search-bank-account.mapper';
import type { KeycloakUserType } from 'src/types/keycloak.types';

import { TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { CopyableText } from 'src/components/copyable-text';
import { ShowWithLogo } from 'src/components/show-with-logo';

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
        <ShowWithLogo url={row.logoUrl} name={row.bankFaName} />
      </TableCell>

      {/* sheba-number */}
      <TableCell align="left">
        <CopyableText text={row.sheba} tooltip={false} />
      </TableCell>

      {/* card-number */}
      <TableCell align="left">
        <CopyableText text={row.cardNumber} tooltip={false} />
      </TableCell>

      {/* account-number */}
      <TableCell align="left">
        <CopyableText text={row.accountNumber} tooltip={false} />
      </TableCell>

      {/* maker */}
      <TableCell align="left">
        <Typography variant="body2">{row.createdByAdmin ? user?.name : t('user')}</Typography>
      </TableCell>
    </TableRow>
  );
};
