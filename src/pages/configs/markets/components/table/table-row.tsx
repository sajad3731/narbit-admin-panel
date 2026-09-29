import type { FC } from 'react';
import type { MappedSearchMarketConfigs } from '@/domains/configs/markets/mappers/search-market-configs.mapper';

import { TableCell, TableRow, Typography } from '@mui/material';

import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { MarketStatusChipMapper } from '@/constants/chips';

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
}) => (
  <TableRow
    hover
    selected={selected}
    aria-checked={selected}
    tabIndex={-1}
    onClick={onRowAction}
    sx={{ cursor: onRowAction ? 'pointer' : 'default' }}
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
    <TableCell align="center">
      <Typography variant="body2" sx={{ direction: 'rtl' }}>
        {row.spreadRate}&nbsp;&nbsp;&nbsp;%
      </Typography>
    </TableCell>
    {/* status */}
    <TableCell align="center">
      <TChip {...MarketStatusChipMapper[row.status]} />
    </TableCell>
  </TableRow>
);
