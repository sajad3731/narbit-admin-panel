import type { MappedManualTransfer } from '@/domains/marketing/mappers/search-manual-transfers.mapper';
import type { FC } from 'react';

import { Eye } from 'lucide-react';

import { IconButton, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { ManualTransferAudienceChipMapper, ManualTransferTypeChipMapper } from '@/constants/chips';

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

      {/* title — the description is what tells two same-titled transfers apart */}
      <TableCell>
        <Stack direction="column">
          <Typography variant="subtitle2" noWrap>
            {row.title}
          </Typography>
          {row.description && (
            <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
              {row.description}
            </Typography>
          )}
        </Stack>
      </TableCell>

      <TableCell>
        <TChip {...ManualTransferTypeChipMapper[row.manual_transfer_type]} />
      </TableCell>

      <TableCell>
        <TChip {...ManualTransferAudienceChipMapper[row.audience_type]} />
      </TableCell>

      <TableCell>{row.currency_type_meta.persian_name || row.currency_type}</TableCell>

      <TableCell>
        <ShowCurrency value={row.amount_per_recipient} currencyType={row.currency_type} />
      </TableCell>

      <TableCell>{row.recipient_count}</TableCell>

      <TableCell>
        <ShowCurrency value={row.total_amount} currencyType={row.currency_type} />
      </TableCell>

      {/* notification — the API models it as a nullable type, so its presence
          is the answer to "was anyone told?" */}
      <TableCell>
        {row.notification_type ? t(`notification-types.${row.notification_type}`) : '-'}
      </TableCell>

      <TableCell>{toJalali(row.created_at, 'YYYY/MM/DD HH:mm')}</TableCell>

      <TableCell>{row.created_by_admin || '-'}</TableCell>

      <TableCell>
        <Can perm={PERM.marketingGetManualTransfer}>
          <Tooltip title={t('manual-transfer.details-title')}>
            <IconButton size="small" onClick={onShowDetails} aria-label="show-details">
              <Eye size={18} />
            </IconButton>
          </Tooltip>
        </Can>
      </TableCell>
    </TableRow>
  );
};
