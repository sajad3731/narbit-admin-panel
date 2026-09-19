import type { MappedUserGiftCodePayout } from '@/domains/marketing/mappers/search-user-gift-code-payouts.mapper';
import type { FC } from 'react';

import { Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';
import { TChip } from '@/components/translated-chip';
import { CampaignPayoutStatusChipMapper } from '@/constants/chips';

// ----------------------------------------------------------------------

interface GiftCodesTableRowProps {
  rowNumber: number;
  row: MappedUserGiftCodePayout;
}

// ----------------------------------------------------------------------

export const GiftCodesTableRow: FC<GiftCodesTableRowProps> = ({ rowNumber, row }) => (
  <TableRow hover tabIndex={-1}>
    {/* row */}
    <TableCell align="left">
      <Typography variant="body2">{rowNumber}</Typography>
    </TableCell>

    {/* cryptocurrency */}
    <TableCell align="left">
      <ShowWithLogo
        url={row.currency_type_meta.logo_url}
        name={row.currency_type_meta.persian_name}
        code={row.currency_type_meta.code}
      />
    </TableCell>

    {/* received amount */}
    <TableCell align="left">
      <ShowCurrency value={row.amount} currencyType={row.currency_type} />
    </TableCell>

    {/* gift code — a static campaign hands everyone the same code, a unique one
        gives each beneficiary their own, with the readable equivalent under it */}
    <TableCell align="left" dir="ltr">
      <Stack direction="column">
        <Typography variant="body2">{row.gift_code || '-'}</Typography>
        {row.equivalent_code && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {row.equivalent_code}
          </Typography>
        )}
      </Stack>
    </TableCell>

    {/* receive date */}
    <TableCell align="left">
      <Typography variant="body2">{toJalali(row.created_at)}</Typography>
    </TableCell>

    {/* status */}
    <TableCell align="left">
      <TChip {...CampaignPayoutStatusChipMapper[row.status_type]} />
    </TableCell>
  </TableRow>
);
