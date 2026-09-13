import type { MappedManualTransfer } from '@/domains/marketing/mappers/search-manual-transfers.mapper';
import type { FC } from 'react';

import { Chip, TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { ManualTransferType } from '@/api/generated/api';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { CopyableText } from '@/components/copyable-text';
import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';

// ----------------------------------------------------------------------

/** «فعال» / «غیرفعال» — how the list answers each yes-or-no column. */
const activeChip = (isActive: boolean) =>
  ({
    label: isActive ? 'active' : 'not-active',
    color: isActive ? 'success' : 'default',
    size: 'small',
    variant: 'soft',
  }) as const;

// ----------------------------------------------------------------------

interface ManualTransferRowProps {
  rowNumber: number;
  row: MappedManualTransfer;
  onShowDetails: () => void;
}

// ----------------------------------------------------------------------

export const ManualTransferRow: FC<ManualTransferRowProps> = ({
  rowNumber,
  row,
  onShowDetails,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover tabIndex={-1} className="ss02">
      <TableCell>{rowNumber}</TableCell>

      <TableCell>
        <Typography variant="body2" noWrap sx={{ maxWidth: 220 }}>
          {row.title}
        </Typography>
      </TableCell>

      {/* source id — the sender the admin typed in */}
      <TableCell>
        <CopyableText text={row.sender_user_uuid} />
      </TableCell>

      <TableCell>{row.currency_type_meta?.persian_name || row.currency_type}</TableCell>

      {/* transfer amount — what left the sender, every recipient together */}
      <TableCell>
        <ShowCurrency
          value={row.total_amount}
          currencyType={row.currency_type}
          stackProps={{ sx: { justifyContent: 'flex-start' } }}
        />
      </TableCell>

      <TableCell>{t(`manual-transfer.audience-types.${row.audience_type}`)}</TableCell>

      <TableCell align="center">
        <TChip {...activeChip(row.manual_transfer_type === ManualTransferType.REWARD)} />
      </TableCell>

      {/* notification — the API models it as a nullable type, so its presence
          is the answer to "was anyone told?" */}
      <TableCell align="center">
        <TChip {...activeChip(!!row.notification_type)} />
      </TableCell>

      <TableCell align="center">
        <Can perm={PERM.marketingGetManualTransfer}>
          <Chip
            size="small"
            variant="soft"
            color="info"
            label={t('manual-transfer.details')}
            onClick={onShowDetails}
          />
        </Can>
      </TableCell>
    </TableRow>
  );
};
