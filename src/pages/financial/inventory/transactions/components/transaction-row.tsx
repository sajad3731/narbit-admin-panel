import type { MappedInventoryMovement } from '@/domains/inventory/mappers/search-inventory-movements.mapper';
import type { FC } from 'react';

import { TableCell, TableRow } from '@mui/material';

import { toJalali } from '@/utils/date';

import { CurrencyType, OTCProviderInventoryMovementType } from '@/api/generated/api';
import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import {
  InventoryMovementFlowTypeChipMapper,
  InventoryMovementTypeChipMapper,
  SideChipMapper,
} from '@/constants/chips';

// ----------------------------------------------------------------------

interface TransactionRowProps {
  rowNumber: number;
  row: MappedInventoryMovement;
}

// ----------------------------------------------------------------------

export const TransactionRow: FC<TransactionRowProps> = ({ rowNumber, row }) => (
  <TableRow hover tabIndex={-1} className="ss02">
    <TableCell>{rowNumber}</TableCell>

    <TableCell>
      <ShowWithLogo
        url={row.currency_meta?.logo_url}
        name={row.currency_meta?.persian_name ?? row.currency_type}
        code={row.currency_type}
      />
    </TableCell>

    <TableCell>
      {/* A trade fill has a buy/sell side; every other movement shows its own type. */}
      <TChip
        size="small"
        variant="soft"
        {...(row.movement_type === OTCProviderInventoryMovementType.TRADE_FILL
          ? SideChipMapper[row.side_type]
          : InventoryMovementTypeChipMapper[row.movement_type])}
      />
    </TableCell>

    <TableCell>
      {/* Only a trade fill stands for a flow; every other movement leaves it empty. */}
      {row.flow_type && (
        <TChip
          size="small"
          variant="soft"
          {...InventoryMovementFlowTypeChipMapper[row.flow_type]}
        />
      )}
    </TableCell>

    <TableCell>
      <ShowCurrency
        value={row.volume}
        currencyType={row.currency_type}
        stackProps={{ sx: { justifyContent: 'flex-start' } }}
      />
    </TableCell>

    <TableCell>
      <ShowCurrency
        value={row.value_in_usdt}
        currencyType={CurrencyType.USDT}
        stackProps={{ sx: { justifyContent: 'flex-start' } }}
      />
    </TableCell>

    {/* unit price and total are toman */}
    <TableCell>
      <ShowCurrency value={row.unit_price} stackProps={{ sx: { justifyContent: 'flex-start' } }} />
    </TableCell>

    <TableCell>
      <ShowCurrency
        value={row.value_in_irr}
        stackProps={{ sx: { justifyContent: 'flex-start' } }}
      />
    </TableCell>

    <TableCell>{toJalali(row.occurred_at, 'YYYY/MM/DD HH:mm')}</TableCell>
  </TableRow>
);
