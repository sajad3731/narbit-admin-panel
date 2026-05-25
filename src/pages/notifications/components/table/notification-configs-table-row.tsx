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
        {row.emailConfig?.status ? (
          <TChip {...NotificationStatusChipMapper[row.emailConfig.status]} />
        ) : (
          '-'
        )}
      </TableCell>
      {/* پیامک */}
      <TableCell align="center">
        {row.smsConfig?.status ? (
          <TChip {...NotificationStatusChipMapper[row.smsConfig.status]} />
        ) : (
          '-'
        )}
      </TableCell>
      {/* اپ پوش */}
      <TableCell align="center">
        {row.appPushConfig?.status ? (
          <TChip {...NotificationStatusChipMapper[row.appPushConfig.status]} />
        ) : (
          '-'
        )}
      </TableCell>
      {/* وب پوش */}
      <TableCell align="center">
        {row.webPushConfig?.status ? (
          <TChip {...NotificationStatusChipMapper[row.webPushConfig.status]} />
        ) : (
          '-'
        )}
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
