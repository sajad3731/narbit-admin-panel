import type { FC, MouseEventHandler } from 'react';
import type { MappedSearchPlatformBankAccounts } from 'src/domains/configs/platform-bank-accounts/mappers/search-platform-bank-accounts.mapper';

import { TableCell, TableRow, Typography } from '@mui/material';

import { CopyableText } from 'src/components/copyable-text';
import { ShowWithLogo } from 'src/components/show-with-logo';
import { TChip } from 'src/components/translated-chip';
import { NotificationStatusChipMapper } from 'src/constants/chips';
import { useTranslate } from 'src/locales';
import { toJalali } from 'src/utils/date';

// ----------------------------------------------------------------------

type PlatformBankAccountsTableRowProps = {
  rowNumber: number;
  row: MappedSearchPlatformBankAccounts;
  onRowAction?: MouseEventHandler<HTMLTableRowElement>;
};

export const PlatformBankAccountsTableRow: FC<PlatformBankAccountsTableRowProps> = ({
  rowNumber,
  row,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover onClick={onRowAction} sx={{ cursor: 'pointer' }}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* bank */}
      <TableCell align="left">
        <ShowWithLogo name={row.bank_type_meta?.persian_name} url={row.bank_type_meta?.logo_url} />
      </TableCell>
      {/* account name */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.account_name}
        </Typography>
      </TableCell>
      {/* account number */}
      <TableCell align="center">
        <CopyableText text={row.account_number} tooltip />
      </TableCell>
      {/* sheba number */}
      <TableCell align="center">
        <CopyableText text={row.sheba_number} tooltip />
      </TableCell>
      {/* card number */}
      <TableCell align="center">
        <CopyableText text={row.card_number} tooltip />
      </TableCell>
      {/* transfer type */}
      <TableCell align="center">
        <Typography variant="body2">
          {t(`fiat-transfer-types.${row.fiat_transfer_type}`)}
        </Typography>
      </TableCell>
      {/* transfer method */}
      <TableCell align="center">
        <Typography variant="body2" noWrap>
          {t(`transfer-method-types.${row.transfer_method_type}`)}
        </Typography>
      </TableCell>
      {/* status */}
      <TableCell align="center">
        <TChip size="small" variant="soft" {...NotificationStatusChipMapper[row.status_type]} />
      </TableCell>
      {/* automated */}
      <TableCell align="center">
        <TChip
          size="small"
          variant="soft"
          color={row.is_automated ? 'success' : 'default'}
          label={row.is_automated ? t('yes') : t('no')}
        />
      </TableCell>
      {/* by */}
      <TableCell align="center">
        <Typography variant="body2" noWrap>
          {row.created_by_admin || '-'}
        </Typography>
      </TableCell>
      {/* date */}
      <TableCell align="center">
        <Typography variant="body2">{toJalali(row.created_at)}</Typography>
      </TableCell>
    </TableRow>
  );
};
