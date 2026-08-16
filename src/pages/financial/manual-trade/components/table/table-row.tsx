import type { MappedManualTrade } from '@/domains/report/mappers/search-manual-trades.mapper';
import type { FC } from 'react';

import { SquarePen } from 'lucide-react';

import { Chip, IconButton, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { ManualTradeStatusChipMapper } from '@/constants/chips';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';

// ----------------------------------------------------------------------

type ManualTradeTableRowProps = {
  row: MappedManualTrade;
  onEdit?: () => void;
};

export const ManualTradeTableRow: FC<ManualTradeTableRowProps> = ({ row, onEdit }) => {
  const { t } = useTranslate('common');

  return (
    <TableRow hover>
      {/* ارز پرداختی — the side the user pays with */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.quote_currency_meta?.logo_url}
          name={row.quote_currency_meta?.persian_name}
          code={row.quote_currency_meta?.code}
        />
      </TableCell>
      {/* مقدار پرداختی */}
      <TableCell align="left">
        <ShowCurrency
          value={row.quote_amount}
          currencyType={row.quote_currency_meta?.code}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* ارز دریافتی — the side the user receives */}
      <TableCell align="left">
        <ShowWithLogo
          url={row.base_currency_meta?.logo_url}
          name={row.base_currency_meta?.persian_name}
          code={row.base_currency_meta?.code}
        />
      </TableCell>
      {/* مقدار دریافتی */}
      <TableCell align="left">
        <ShowCurrency
          value={row.base_amount}
          currencyType={row.base_currency_meta?.code}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* قیمت واحد — the base priced in the quote currency */}
      <TableCell align="left">
        <ShowCurrency
          value={row.unit_price}
          currencyType={row.quote_currency_meta?.code}
          stackProps={{ sx: { justifyContent: 'start' } }}
        />
      </TableCell>
      {/* وضعیت */}
      <TableCell align="left">
        <TChip {...ManualTradeStatusChipMapper[row.status_type]} />
      </TableCell>
      {/* تاریخ ثبت — date over time, as the design splits it */}
      <TableCell align="left">
        <Stack direction="column">
          <Typography variant="body2">{toJalali(row.created_at, 'YYYY/MM/DD')}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {toJalali(row.created_at, 'HH:mm')}
          </Typography>
        </Stack>
      </TableCell>
      {/* کاربر */}
      <TableCell align="left">
        <Chip
          variant="soft"
          color="info"
          size="small"
          label={row.user_phone}
          sx={{ direction: 'ltr' }}
        />
      </TableCell>
      {/* عملیات */}
      <TableCell align="left">
        <Tooltip title={t('edit-manual-trade')}>
          <IconButton size="small" onClick={onEdit}>
            <SquarePen size={20} />
          </IconButton>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
};
