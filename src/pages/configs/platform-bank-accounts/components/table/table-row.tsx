import type { MappedSearchPlatformBankAccounts } from '@/domains/configs/platform-bank-accounts/mappers/search-platform-bank-accounts.mapper';
import type { FC, MouseEventHandler } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { CopyableText } from '@/components/copyable-text';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { NotificationStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';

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
      <TableCell align="left">
        <CopyableText text={row.account_number} tooltip />
      </TableCell>
      {/* sheba number */}
      <TableCell align="left">
        <CopyableText text={row.sheba_number} tooltip />
      </TableCell>
      {/* card number */}
      <TableCell align="left">
        <CopyableText text={row.card_number} tooltip />
      </TableCell>
      {/* transfer type */}
      <TableCell align="left">
        <Typography variant="body2">
          {t(`fiat-transfer-types.${row.fiat_transfer_type}`)}
        </Typography>
      </TableCell>
      {/* transfer method */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {t(`transfer-method-types.${row.transfer_method_type}`)}
        </Typography>
      </TableCell>
      {/* fiat provider type */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {t(`fiat-provider-types.${row.provider_type}`)}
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
      {/* default */}
      <TableCell align="center">
        <TChip
          size="small"
          variant="soft"
          color={row.is_default ? 'success' : 'default'}
          label={row.is_default ? t('yes') : t('no')}
        />
      </TableCell>
      {/* by */}
      <TableCell align="center">
        <Typography variant="body2" noWrap>
          {row.created_by_admin || '-'}
        </Typography>
      </TableCell>
      {/* date */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {toJalali(row.created_at)}
        </Typography>
      </TableCell>
    </TableRow>
  );
};
