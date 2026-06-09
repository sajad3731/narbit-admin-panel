import type { FC } from 'react';
import type { MappedInventoryMovement } from 'src/domains/inventory/mappers/search-inventory-movements.mapper';

import { Box, Tooltip, TableRow, TableCell, Typography } from '@mui/material';

import { toJalali } from 'src/utils/date';

import { useTranslate } from 'src/locales';
import { inventoryDeltaColor, formatInventoryBalance } from 'src/domains/inventory/utils';

import { CopyableText } from 'src/components/copyable-text';
import { ShowWithLogo } from 'src/components/show-with-logo';

import { MovementTypeLabel } from '../../components/movement-type-label';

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
        <Tooltip title={toJalali(row.createdAt, 'YYYY/MM/DD HH:mm')} placement="top">
          <Box component="span">{toJalali(row.createdAt, 'YYYY/MM/DD HH:mm')}</Box>
        </Tooltip>
      </TableCell>

      {/* provider */}
      <TableCell>{row.providerName}</TableCell>

      {/* currency */}
      <TableCell>
        <ShowWithLogo
          url={row.currencyMeta?.logo_url}
          name={row.currencyMeta?.persian_name}
          code={row.currencyType}
        />
      </TableCell>

      {/* movement-type */}
      <TableCell>
        <MovementTypeLabel movementType={row.movementType} />
      </TableCell>

      {/* signed-amount */}
      <TableCell align="right" sx={{ color: inventoryDeltaColor(row.signedAmount) }}>
        {formatInventoryBalance(row.signedAmount, row.currencyMeta)}
      </TableCell>

      {/* unit-price */}
      <TableCell>{row.unitPrice ?? '—'}</TableCell>

      {/* reference */}
      <TableCell onClick={(e) => e.stopPropagation()}>
        {row.referenceUuid ? (
          <CopyableText copyableText={row.referenceUuid}>
            <Tooltip title={row.referenceUuid} placement="top">
              <Typography variant="caption">
                {row.referenceType ?? ''} · {row.referenceUuid.slice(0, 8)}…
              </Typography>
            </Tooltip>
          </CopyableText>
        ) : (
          '—'
        )}
      </TableCell>

      {/* created-by */}
      <TableCell>
        {row.createdByAdmin ??
          (row.movementType === 'TRADE_FILL' ? t('inventory.system') : '—')}
      </TableCell>

      {/* notes */}
      <TableCell>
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
          '—'
        )}
      </TableCell>
    </TableRow>
  );
};
