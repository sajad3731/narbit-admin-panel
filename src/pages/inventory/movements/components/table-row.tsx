import type { FC } from 'react';
import type { MappedInventoryMovement } from '@/domains/inventory/mappers/search-inventory-movements.mapper';

import { Box, TableCell, TableRow, Tooltip } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';
import { signedAmountSxColor } from '@/utils/ui';

import { CopyableText } from '@/components/copyable-text';
import { ShowWithLogo } from '@/components/show-with-logo';

import { ShowCurrency } from '@/components/show-currency';
import { TChip } from '@/components/translated-chip';
import { MovementTypeChipMapper } from '@/constants/chips';

// ----------------------------------------------------------------------

type MovementsTableRowProps = {
  row: MappedInventoryMovement;
  onRowAction: () => void;
};

export const MovementsTableRow: FC<MovementsTableRowProps> = ({ row, onRowAction }) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover sx={{ cursor: 'pointer' }} onClick={onRowAction}>
      {/* timestamp */}
      <TableCell dir="ltr">
        <CopyableText
          text={toJalali(row.createdAt, 'YYYY/MM/DD HH:mm')}
          tooltip
          typographyProps={{ sx: { maxWidth: 110 } }}
        />
      </TableCell>

      {/* provider */}
      <TableCell>{row.providerName}</TableCell>

      {/* currency — `isRial` comes from the always-present currency code, not the
          nullable meta; a meta without a name falls back to the code. */}
      <TableCell>
        <ShowWithLogo
          url={row.currencyMeta?.logo_url}
          name={row.isRial ? t('toman') : (row.currencyMeta?.persian_name ?? row.currencyType)}
          code={row.currencyType}
        />
      </TableCell>

      {/* movement-type */}
      <TableCell>
        <TChip {...MovementTypeChipMapper[row.movementType]} />
      </TableCell>

      {/* signed-amount */}
      <TableCell align="right" sx={{ color: signedAmountSxColor(row.signedAmount) }}>
        <ShowCurrency
          value={row.signedAmount}
          currencyType=" "
          stackProps={{ sx: { justifyContent: 'end' } }}
        />
      </TableCell>

      {/* unit-price */}
      <TableCell align="right">
        <ShowCurrency value={row.unitPrice} stackProps={{ sx: { justifyContent: 'end' } }} />
      </TableCell>

      {/* reference */}
      <TableCell align="center">
        <CopyableText text={row.referenceUuid} copyableText={row.referenceUuid} />
      </TableCell>

      {/* created-by */}
      <TableCell align="center">
        {row.createdByAdmin ?? (row.movementType === 'TRADE_FILL' ? t('inventory.system') : '—')}
      </TableCell>

      {/* notes */}
      <TableCell align="center">
        {row.notes ? (
          <Tooltip title={row.notes} placement="top">
            <Box
              component="span"
              sx={{
                display: 'inline-block',
                maxWidth: 220,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                verticalAlign: 'bottom',
              }}
            >
              {row.notes}
            </Box>
          </Tooltip>
        ) : (
          '-'
        )}
      </TableCell>
    </TableRow>
  );
};
