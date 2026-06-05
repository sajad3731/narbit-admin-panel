import type { FC } from 'react';
import type { MappedSearchPlatformBankAccounts } from 'src/domains/configs/platform-bank-accounts/mappers/search-platform-bank-accounts.mapper';

import { TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import { ShowWithLogo } from 'src/components/show-with-logo';
import { TChip } from 'src/components/translated-chip';
import { NotificationStatusChipMapper } from 'src/constants/chips';
import { useTranslate } from 'src/locales';
import { toJalali } from 'src/utils/date';

// ----------------------------------------------------------------------

type PlatformBankAccountsTableRowProps = {
  rowNumber: number;
  row: MappedSearchPlatformBankAccounts;
  selected?: boolean;
};

export const PlatformBankAccountsTableRow: FC<PlatformBankAccountsTableRowProps> = ({
  rowNumber,
  row,
  selected,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1}>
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
        <Typography variant="body2">{row.account_name}</Typography>
      </TableCell>
      {/* account number */}
      <TableCell align="center">
        <Typography variant="body2">{row.account_number}</Typography>
      </TableCell>
      {/* sheba number */}
      <TableCell align="center">
        <Tooltip title={row.sheba_number}>
          <Typography variant="body2" noWrap maxWidth={120} textOverflow="ellipsis">
            {row.sheba_number}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* card number */}
      <TableCell align="center">
        <Tooltip title={row.card_number ?? ''}>
          <Typography variant="body2" noWrap maxWidth={120} textOverflow="ellipsis">
            {row.card_number || '-'}
          </Typography>
        </Tooltip>
      </TableCell>
      {/* transfer type */}
      <TableCell align="center">
        <Typography variant="body2">{t(`fiat-transfer-types.${row.fiat_transfer_type}`)}</Typography>
      </TableCell>
      {/* transfer method */}
      <TableCell align="center">
        <Typography variant="body2">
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
        <Typography variant="body2">{row.created_by_admin || '-'}</Typography>
      </TableCell>
      {/* date */}
      <TableCell align="center">
        <Typography variant="body2">{toJalali(row.created_at)}</Typography>
      </TableCell>
    </TableRow>
  );
};
