import type { FC } from 'react';
import type { ChipProps } from '@mui/material';
import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { X, SquarePen, CheckCircle2 } from 'lucide-react';

import { Chip, Tooltip, TableRow, TableCell, Typography, IconButton } from '@mui/material';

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

type SearchNotificationConfigsTableRowProps = {
  rowNumber: number;
  row: MappedSearchNotificationConfigs;
  selected?: boolean;
  onRowAction?: () => void;
};

export const SearchNotificationConfigsTableRow: FC<SearchNotificationConfigsTableRowProps> = ({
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
      {/* نوع اعلان */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {t(`notification-types.${row.type}`)}
        </Typography>
      </TableCell>
      {/* توضیحات */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {/* TODO: need to complete later */}-
        </Typography>
      </TableCell>
      {/* دسته‌بندی */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {t(`notification-categories.${row.category}`)}
        </Typography>
      </TableCell>
      {/* نمایش در پنل */}
      <TableCell align="center">
        <StatusChip status={row.shouldPersist} />
      </TableCell>
      {/* پست الکترونیکی */}
      <TableCell align="center">
        <StatusChip status={Boolean(row.emailId)} onlyIcon />
      </TableCell>
      {/* پیامک */}
      <TableCell align="center">
        <StatusChip status={Boolean(row.smsConfig?.isActive)} onlyIcon />
      </TableCell>
      {/* اپ پوش */}
      <TableCell align="center">
        <StatusChip status={Boolean(row.appPushId)} onlyIcon />
      </TableCell>
      {/* وب پوش */}
      <TableCell align="center">
        <StatusChip status={Boolean(row.webPushId)} onlyIcon />
      </TableCell>
      {/* عملیات */}
      <TableCell align="center">
        <Tooltip title={t('edit-notification')}>
          <IconButton onClick={onRowAction}>
            <SquarePen />
          </IconButton>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
};
