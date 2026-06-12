import type { FC } from 'react';
import type { MappedInventoryMovement } from 'src/domains/inventory/mappers/search-inventory-movements.mapper';

import { Box, TableCell, TableRow, Tooltip } from '@mui/material';

import { toJalali } from 'src/utils/date';

import { useTranslate } from 'src/locales';
import { signedAmountSxColor } from 'src/utils/amount-color';

import { CopyableText } from 'src/components/copyable-text';
import { ShowWithLogo } from 'src/components/show-with-logo';

import { ShowCurrency } from 'src/components/show-currency';
import { TChip } from 'src/components/translated-chip';
import { MovementTypeChipMapper } from 'src/constants/chips';

// ----------------------------------------------------------------------

type MovementsTableRowProps = {
  row: MappedInventoryMovement;
  onRowAction: () => void;
};

export const MovementsTableRow: FC<MovementsTableRowProps> = ({ row, onRowAction }) => {
  const { t } = useTranslate('common');

  const isRial = row.currencyMeta?.code === 'IRR';

  return (
    <TableRow hover sx={{ cursor: 'pointer' }} onClick={onRowAction}>
      {/* timestamp */}
      <TableCell dir="ltr">
        <CopyableText
          text={toJalali(row.createdAt, 'YYYY/MM/DD HH:mm')}
          tooltip
          typographyProps={{
            maxWidth: 110,
          }}
        />
      </TableCell>

      {/* provider */}
      <TableCell>{row.providerName}</TableCell>

      {/* currency */}
      <TableCell>
        <ShowWithLogo
          url={row.currencyMeta?.logo_url}
          name={!isRial ? row.currencyMeta?.persian_name : t('toman')}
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
          stackProps={{
            justifyContent: 'end',
          }}
        />
      </TableCell>

      {/* unit-price */}
      <TableCell align="right">
        <ShowCurrency
          value={row.unitPrice}
          stackProps={{
            justifyContent: 'end',
          }}
        />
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
