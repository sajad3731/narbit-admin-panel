import type { MappedManualTrade } from '@/domains/report/mappers/search-manual-trades.mapper';
import type { FC } from 'react';

import { SquarePen } from 'lucide-react';

import { Chip, IconButton, TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { ManualTradeStatusChipMapper } from '@/constants/chips';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';

// ----------------------------------------------------------------------

type ManualTradeTableRowProps = {
  row: MappedManualTrade;
  /** Off where the table already belongs to one user, e.g. the user page. */
  showUser?: boolean;
  onEdit?: () => void;
};

export const ManualTradeTableRow: FC<ManualTradeTableRowProps> = ({
  row,
  showUser = true,
  onEdit,
}) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover>
      {/* ارز پرداختی — the side the user pays with */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.quote_currency_meta?.logo_url}
          name={row.quote_currency_meta?.persian_name}
          code={row.quote_currency_type}
        />
      </TableCell>
      {/* مقدار پرداختی — units come from the always-present codes, never the meta,
          so a crypto amount is never mistaken for rial and cut to a whole number */}
      <TableCell align="left">
        <ShowCurrency
          value={row.quote_amount}
          currencyType={row.quote_currency_type}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* ارز دریافتی — the side the user receives */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.base_currency_meta?.logo_url}
          name={row.base_currency_meta?.persian_name}
          code={row.base_currency_type}
        />
      </TableCell>
      {/* مقدار دریافتی */}
      <TableCell align="left">
        <ShowCurrency
          value={row.base_amount}
          currencyType={row.base_currency_type}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* قیمت واحد — the base priced in the quote currency */}
      <TableCell align="left">
        <ShowCurrency
          value={row.unit_price}
          currencyType={row.quote_currency_type}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* وضعیت */}
      <TableCell align="left">
        <TChip {...ManualTradeStatusChipMapper[row.status_type]} />
      </TableCell>
      {/* تاریخ ثبت */}
      <TableCell align="left">
        <Typography variant="body2">{toJalali(row.created_at, 'YYYY/MM/DD HH:mm')}</Typography>
      </TableCell>
      {/* کاربر */}
      {showUser && (
        <TableCell align="left">
          <Chip
            variant="soft"
            color="info"
            size="small"
            label={row.user_phone}
            sx={{ direction: 'ltr' }}
          />
        </TableCell>
      )}
      {/* عملیات — the edit dialog hydrates from the detail and saves with a patch */}
      <TableCell align="left">
        <Can allOf={[PERM.reportGetManualTrade, PERM.reportUpdateManualTrade]}>
          <Tooltip title={t('edit-manual-trade')}>
            <IconButton size="small" onClick={onEdit}>
              <SquarePen size={20} />
            </IconButton>
          </Tooltip>
        </Can>
      </TableCell>
    </TableRow>
  );
};
