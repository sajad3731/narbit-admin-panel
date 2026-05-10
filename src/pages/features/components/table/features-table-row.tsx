import type { FC } from 'react';
import type { ChipProps } from '@mui/material';
import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { X, SquarePen, CheckCircle2 } from 'lucide-react';

import { Chip, Stack, Tooltip, TableRow, TableCell, Typography, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

interface StatusChip {
  status: boolean;
  onlyIcon?: boolean;
}

const StatusChip: FC<StatusChip> = ({ status, onlyIcon = false }) => {
  const { t } = useTranslate();

  const label: ChipProps['label'] = status ? t('active') : t('not-active');
  const color: ChipProps['color'] = status ? 'success' : 'error';
  const icon: ChipProps['icon'] = status ? <CheckCircle2 size={16} /> : <X size={16} />;

  if (onlyIcon) {
    return (
      <Chip
        component="div"
        variant="soft"
        color={color}
        icon={icon}
        slotProps={{
          label: {
            sx: {
              display: 'none',
            },
          },
        }}
        sx={{
          width: 34,
          height: 24,
          pr: 1.3,
        }}
      />
    );
  } else {
    return <Chip component="div" variant="soft" label={label} color={color} />;
  }
};

// ----------------------------------------------------------------------

type FeaturesTableRowProps = {
  rowNumber: number;
  row: MappedSearchNotificationConfigs;
  selected?: boolean;
  onRowAction?: () => void;
};

export const FeaturesTableRow: FC<FeaturesTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* ردیف */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* آیدی فیچر */}
      <TableCell align="left">
        <Typography variant="body2" noWrap />
      </TableCell>
      {/* نام فیچر */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr" />
      </TableCell>
      {/* توضیحات */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr" />
      </TableCell>
      {/* وضعیت پیشفرض */}
      <TableCell align="center">
        <StatusChip status={row.shouldPersist} />
      </TableCell>
      {/* تگ پیشفرض */}
      <TableCell align="center">
        <StatusChip status={Boolean(row.emailId)} onlyIcon />
      </TableCell>
      {/* والد */}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr" />
      </TableCell>
      {/* ساخته شده توسط */}
      <TableCell align="center">
        <Typography variant="body2" dir="ltr" />
      </TableCell>
      {/* عملیات */}
      <TableCell align="center">
        <Stack direction="row" alignItems="center" justifyContent="center">
          <Tooltip title={t('edit-notification')}>
            <IconButton onClick={onRowAction}>
              <SquarePen />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
