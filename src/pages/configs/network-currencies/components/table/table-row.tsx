import type { NetworkCurrencyGroup } from '@/domains/configs/network-currencies/mappers/search-network-currency-configs.mapper';
import type { FC, MouseEventHandler } from 'react';

import { SquarePen } from 'lucide-react';

import { Chip, IconButton, Stack, TableCell, TableRow } from '@mui/material';

import { useTranslate } from '@/locales';

import { ShowWithLogo } from '@/components/show-with-logo';

// ----------------------------------------------------------------------

type NetworkCurrencyConfigsTableRowProps = {
  rowNumber: number;
  row: NetworkCurrencyGroup;
  /** Logo/name of the currency, resolved from the currencies config. */
  currencyMeta?: { persian_name: string; logo_url: string };
  onRowAction?: MouseEventHandler<HTMLElement>;
};

export const NetworkCurrencyConfigsTableRow: FC<NetworkCurrencyConfigsTableRowProps> = ({
  rowNumber,
  row,
  currencyMeta,
  onRowAction,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover onClick={onRowAction} sx={{ cursor: 'pointer' }}>
      {/* row */}
      <TableCell align="left">{rowNumber}</TableCell>
      {/* cryptocurrency */}
      <TableCell align="left">
        <ShowWithLogo
          url={currencyMeta?.logo_url}
          name={currencyMeta?.persian_name || row.currencyType}
          code={row.currencyType}
        />
      </TableCell>
      {/* networks */}
      <TableCell align="left">
        <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>
          {row.configs.map((config) => (
            <Chip
              key={config.id}
              size="small"
              variant="soft"
              label={config.networkLabel}
              color={config.status_type === 'ACTIVE' ? 'success' : 'default'}
            />
          ))}
        </Stack>
      </TableCell>
      {/* actions */}
      <TableCell align="center">
        <IconButton
          size="small"
          onClick={onRowAction}
          aria-label={t('network-currencies.edit-cryptocurrency')}
        >
          <SquarePen strokeWidth={1.5} size={18} />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};
