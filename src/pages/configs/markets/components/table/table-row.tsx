import type { FC } from 'react';
import type { ChipProps } from '@mui/material';
import type { OTCMarketStatusType } from 'src/api/generated/api';
import type { MappedSearchMarketConfigs } from 'src/domains/configs/markets/mappers/search-market-configs.mapper';

import { ChevronLeft } from 'lucide-react';

import { Box, Chip, Stack, TableRow, TableCell, Typography } from '@mui/material';

import { fNumber } from 'src/utils/format-number';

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
        <Stack direction="row" gap={1} alignItems="center">
          <Box sx={{ width: 24, height: 24 }} borderRadius="50%">
            <img
              src={row.baseCurrencyData?.logo_url}
              style={{ width: '100%', height: '100%', borderRadius: '50%' }}
            />
          </Box>
          <Typography variant="body2">{row.baseCurrencyData?.persian_name}</Typography>
        </Stack>
      </TableCell>
      {/* quote market */}
      <TableCell align="left">
        <Typography variant="body2">{row.quoteCurrencyData?.persian_name}</Typography>
      </TableCell>
      {/* market type */}
      <TableCell align="left">
        <Typography variant="body2">{row.strategy}</Typography>
      </TableCell>
      {/* spread */}
      <TableCell align="left">
        <Typography variant="body2" sx={{ direction: 'rtl' }}>
          {fNumber(row.spreadRate)}&nbsp;&nbsp;&nbsp;%
        </Typography>
      </TableCell>
      {/* status */}
      <TableCell align="left">
        <Chip
          label={marketStatusMapper[row.status].label}
          color={marketStatusMapper[row.status].color}
        />
      </TableCell>
      {/* action */}
      <TableCell align="center">
        <Stack alignItems="center" justifyContent="center">
          <ChevronLeft strokeWidth={1} />
        </Stack>
      </TableCell>
    </TableRow>
  );
};
