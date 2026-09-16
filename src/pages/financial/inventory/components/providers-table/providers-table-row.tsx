import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { InventoryState } from '@/types/inventory-movement.types';
import type { InventoryRowAction } from './row-actions';
import type { FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { BalanceComparisonStatusChipMapper } from '@/constants/chips';
import { normalizeAndTrimDecimal } from '@/utils/number';

import { unitOf } from '../../utils';
import { InventoryRowActions } from './row-actions';

// ----------------------------------------------------------------------

/** The deviation reads as the pair's health: calm inside tolerance, loud past it. */
const DEVIATION_COLOR: Record<InventoryState, string> = {
  OK: 'success.main',
  UNTRACKED: 'text.secondary',
  WARN: 'warning.main',
  ALERT: 'error.main',
  NEGATIVE: 'error.main',
};

interface ProvidersTableRowProps {
  row: MappedInventoryDashboardRow;
  rowNumber: number;
  onAction: (action: InventoryRowAction) => void;
}

// ----------------------------------------------------------------------

export const ProvidersTableRow: FC<ProvidersTableRowProps> = ({ row, rowNumber, onAction }) => {
  const unit = unitOf(row);

  const figure = (value: string | null) => (
    <ShowCurrency
      value={value}
      currencyType={unit}
      stackProps={{ sx: { justifyContent: 'flex-start' } }}
    />
  );

  return (
    <TableRow hover>
      <TableCell>
        <Typography variant="body2">{rowNumber}</Typography>
      </TableCell>
      <TableCell>
        <Typography variant="body2" noWrap>
          {row.provider_name}
        </Typography>
      </TableCell>
      <TableCell>
        <ShowWithLogo
          url={row.currency_meta?.logo_url}
          name={row.currency_meta?.persian_name}
          code={row.currency_type}
        />
      </TableCell>
      <TableCell>{figure(row.initial_balance)}</TableCell>
      <TableCell>{figure(row.current_balance)}</TableCell>
      <TableCell>{figure(row.desired_balance)}</TableCell>
      <TableCell>{figure(row.delta)}</TableCell>
      <TableCell sx={{ color: DEVIATION_COLOR[row.state] }}>
        {row.deviation_percent == null
          ? '-'
          : `${normalizeAndTrimDecimal(row.deviation_percent, { precision: 2 })}%`}
      </TableCell>
      <TableCell>
        <TChip
          size="small"
          variant="soft"
          {...BalanceComparisonStatusChipMapper[row.comparison_status]}
        />
      </TableCell>
      <TableCell align="center">
        <InventoryRowActions onAction={onAction} />
      </TableCell>
    </TableRow>
  );
};
