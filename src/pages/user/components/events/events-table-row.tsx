import type { FC } from 'react';
import type { MappedSearchUserEvents } from '@/domains/user/mappers/search-user-events.mapper';

import { TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

type EventsTableRowProps = {
  rowNumber: number;
  row: MappedSearchUserEvents;
  selected?: boolean;
  onSelectRow?: () => void;
  onRowAction?: () => void;
  adminUserName?: string | undefined;
};

export const EventsTableRow: FC<EventsTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
  adminUserName,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover selected={selected} aria-checked={selected} tabIndex={-1} onClick={onRowAction}>
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>

      {/* activities */}
      <TableCell align="left">
        <Typography variant="body2">
          {row.type ? t(`event-type.${row.type}`, { defaultValue: row.title || row.type }) : '-'}
        </Typography>
      </TableCell>

      {/* date-of-operation*/}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row?.createdAt)}</Typography>
      </TableCell>

      {/* documents */}
      {/* TODO: need to add */}
      <TableCell align="left">
        <Typography variant="body2">{}</Typography>
      </TableCell>

      {/* description */}
      <TableCell align="left">
        <Typography variant="body2">{row.description}</Typography>
      </TableCell>

      {/* by */}
      <TableCell align="left">
        <Typography variant="body2">{row.createdByAdmin ? adminUserName : t('user')}</Typography>
      </TableCell>
    </TableRow>
  );
};
