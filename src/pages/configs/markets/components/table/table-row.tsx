import type { ChipProps } from '@mui/material';
import type { FC } from 'react';
import type { OTCMarketStatusType } from 'src/api/generated/api';
import type { MappedSearchMarketConfigs } from 'src/domains/configs/markets/mappers/search-market-configs.mapper';

import { Chip, TableCell, TableRow, Typography } from '@mui/material';

import { ShowWithLogo } from 'src/components/show-with-logo';
import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type MarketConfigsTableRowProps = {
  rowNumber: number;
  row: MappedSearchMarketConfigs;
  selected?: boolean;
  onRowAction?: () => void;
};

export const MarketConfigsTableRow: FC<MarketConfigsTableRowProps> = ({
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
      {/* base currency */}
      <TableCell align="left">
        <ShowWithLogo
          name={row.baseCurrencyData?.persian_name}
          url={row.baseCurrencyData?.logo_url}
        />
      </TableCell>
      {/* quote market */}
      <TableCell align="left">
        <Typography variant="body2">{row.quoteCurrencyData?.persian_name}</Typography>
      </TableCell>
      {/* market type */}
      <TableCell align="center">
        <Typography variant="body2">{row.strategy}</Typography>
      </TableCell>
      {/* spread */}
      <TableCell align="right">
        <Typography variant="body2" sx={{ direction: 'rtl' }}>
          {row.spreadRate}&nbsp;&nbsp;&nbsp;%
        </Typography>
      </TableCell>
      {/* status */}
      <TableCell align="center">
        <Chip
          label={marketStatusMapper[row.status].label}
          color={marketStatusMapper[row.status].color}
        />
      </TableCell>
    </TableRow>
  );
};
