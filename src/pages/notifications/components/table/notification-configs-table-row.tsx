import type { MappedSearchNotificationConfigs } from '@/domains/notification-configs/mappers/search-notification-configs.mapper';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { BooleanChipMapper, SeverityChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';

import { TChip } from '@/components/translated-chip';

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
          {row.title}
        </Typography>
      </TableCell>
      {/* نوع اعلان به انگلیسی */}
      <TableCell align="left">
        <Typography variant="body2" noWrap>
          {row.type}
        </Typography>
      </TableCell>
      {/* دسته‌بندی */}
      <TableCell align="left">
        <Typography variant="body2" dir="ltr">
          {t(`notification-categories.${row.category}`)}
        </Typography>
      </TableCell>
      {/* شدت — فقط اعلان‌های عملیاتی شدت دارند */}
      <TableCell align="center">
        {row.severity ? <TChip {...SeverityChipMapper[row.severity]} /> : '-'}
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
      {/* متترموست */}
      <TableCell align="center">
        <TChip {...BooleanChipMapper[row.isMattermostActive.toString()]} />
      </TableCell>
      {/* تلگرام */}
      <TableCell align="center">
        <TChip {...BooleanChipMapper[row.isTelegramActive.toString()]} />
      </TableCell>
    </TableRow>
  );
};
