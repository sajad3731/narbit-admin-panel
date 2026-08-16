import type { FC } from 'react';
import type { LabelColor } from '@/components/label';
import type { GiftUniqueCodeRow } from '@/types/gift-code.types';

import { Download, SquarePen, UserRoundPlus } from 'lucide-react';

import { IconButton, Stack, TableCell, TableRow, Tooltip } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';

import { GiftCodeStatusChipMapper } from '@/constants/chips';

interface UniqueCodeTableRowProps {
  row: GiftUniqueCodeRow;
  rowNumber: number;
  onEdit: () => void;
  onAddUsers: () => void;
  onDownload: () => void;
}

export const UniqueCodeTableRow: FC<UniqueCodeTableRowProps> = ({
  row,
  rowNumber,
  onEdit,
  onAddUsers,
  onDownload,
}) => {
  const { t } = useTranslate('common');

  const statusChip = GiftCodeStatusChipMapper[row.status];

  return (
    <TableRow hover>
      <TableCell>{rowNumber}</TableCell>
      <TableCell>{row.codesCount}</TableCell>
      <TableCell dir="ltr">{toJalali(row.startAt, 'YYYY/MM/DD HH:mm')}</TableCell>
      <TableCell dir="ltr">{toJalali(row.endAt, 'YYYY/MM/DD HH:mm')}</TableCell>
      <TableCell>{row.currencyType}</TableCell>
      <TableCell>{row.giftAmount}</TableCell>
      <TableCell>
        {row.audienceScope
          ? t(`gift.audience-scopes.${row.audienceScope}`)
          : t(`gift.audiences.${row.audience}`)}
      </TableCell>
      <TableCell>{row.cap}</TableCell>
      <TableCell>{row.action ? t(`gift.actions.${row.action}`) : t('gift.no-action')}</TableCell>
      <TableCell>
        <Label color={statusChip.color as LabelColor} variant="soft">
          {t(statusChip.label as string)}
        </Label>
      </TableCell>
      <TableCell>
        <Stack direction="row" sx={{ gap: 0.5 }}>
          <Tooltip title={t('gift.edit-title')}>
            <IconButton size="small" onClick={onEdit} aria-label="edit">
              <SquarePen size={18} />
            </IconButton>
          </Tooltip>
          <Tooltip title={t('gift.add-user-title')}>
            <IconButton size="small" onClick={onAddUsers} aria-label="add-users">
              <UserRoundPlus size={18} />
            </IconButton>
          </Tooltip>
          <Tooltip title={t('gift.download-codes-sheet')}>
            <IconButton size="small" onClick={onDownload} aria-label="download-codes">
              <Download size={18} />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
