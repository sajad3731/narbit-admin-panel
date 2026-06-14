import type { FC } from 'react';
import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { TableCell, TableRow, Typography } from '@mui/material';

import { BooleanChipMapper } from 'src/constants/chips';
import { useTranslate } from 'src/locales';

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
    <TableRow
      hover
      selected={selected}
      aria-checked={selected}
      tabIndex={-1}
      onClick={onRowAction}
      sx={{
        cursor: 'pointer',
      }}
    >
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
        <TChip {...BooleanChipMapper[row.isEmailActive.toString()]} />
      </TableCell>
      {/* پیامک */}
      <TableCell align="center">
        <TChip {...BooleanChipMapper[row.isSmsActive.toString()]} />
      </TableCell>
      {/* اپ پوش */}
      <TableCell align="center">
        <TChip {...BooleanChipMapper[row.isAppPushActive.toString()]} />
      </TableCell>
      {/* وب پوش */}
      <TableCell align="center">
        <TChip {...BooleanChipMapper[row.isWebPushActive.toString()]} />
      </TableCell>
    </TableRow>
  );
};
