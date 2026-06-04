import type { ChipProps } from '@mui/material';
import type { FC } from 'react';
import type { OTCMarketStatusType } from 'src/api/generated/api';
import type { MappedSearchMarketConfigs } from 'src/domains/configs/markets/mappers/search-market-configs.mapper';

import { Button, Stack, TableCell, TableRow, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type AppConfigsTableRowProps = {
  rowNumber: number;
  row: MappedSearchMarketConfigs;
  selected?: boolean;
  onRowAction?: () => void;
};

export const AppConfigsTableRow: FC<AppConfigsTableRowProps> = ({
  rowNumber,
  row,
  selected,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  const marketStatusMapper: Record<
    OTCMarketStatusType,
    { color: ChipProps['color']; label: ChipProps['label'] }
  > = {
    ACTIVE: { color: 'success', label: t('market-status.ACTIVE') },
    INACTIVATED_BY_ADMIN: { color: 'error', label: t('market-status.INACTIVATED_BY_ADMIN') },
    INACTIVATED_BY_PLATFORM: {
      color: 'warning',
      label: t('market-status.INACTIVATED_BY_PLATFORM'),
    },
  };
  return (
    <TableRow
      hover
      selected={selected}
      aria-checked={selected}
      tabIndex={-1}
      onClick={onRowAction}
      sx={{ cursor: 'pointer' }}
    >
      {/* row */}
      <TableCell align="left">
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      {/* Required Version */}
      <TableCell align="left" />
      {/* Required Description */}
      <TableCell align="left" />
      {/* Optional Version */}
      <TableCell align="center" />
      {/* Optional Description */}
      <TableCell align="right" />
      {/* Web Version */}
      <TableCell align="center" />
      {/* By */}
      <TableCell align="center" />
      {/* Date */}
      <TableCell align="center" />
      {/* Action */}
      <TableCell align="center">
        <Stack direction="row" alignItems="center" justifyContent="center">
          <Button>{t('update-link')}</Button>
          <Button>{t('website-address')}</Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
