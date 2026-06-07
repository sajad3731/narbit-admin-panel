import type { FC } from 'react';
import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { SquarePen } from 'lucide-react';

import { Tooltip, TableRow, TableCell, Typography, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';
import { BooleanChipMapper, NotificationStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';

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
        <Typography variant="body2" noWrap>
          {row.title || '-'}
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
        <TChip {...BooleanChipMapper[`${row.shouldPersist}`]} />
      </TableCell>
      {/* پست الکترونیکی */}
      <TableCell align="center">
        <TChip {...NotificationStatusChipMapper[row.emailConfig?.status ?? 'INACTIVE']} />
      </TableCell>
      {/* پیامک */}
      <TableCell align="center">
        <TChip {...NotificationStatusChipMapper[row.smsConfig?.status ?? 'INACTIVE']} />
      </TableCell>
      {/* اپ پوش */}
      <TableCell align="center">
        <TChip {...NotificationStatusChipMapper[row.appPushConfig?.status ?? 'INACTIVE']} />
      </TableCell>
      {/* وب پوش */}
      <TableCell align="center">
        <TChip {...NotificationStatusChipMapper[row.webPushConfig?.status ?? 'INACTIVE']} />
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
