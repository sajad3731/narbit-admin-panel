import type { MappedUserPayout } from '@/domains/report/mappers/search-user-payouts.mapper';
import type { FC } from 'react';

import { Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';
import { fullNameCreator } from '@/utils/string';

import { ShowCurrency } from '@/components/show-currency';
import { ShowWithLogo } from '@/components/show-with-logo';

// ----------------------------------------------------------------------

interface CampaignPayoutsTableRowProps {
  rowNumber: number;
  row: MappedUserPayout;
}

// ----------------------------------------------------------------------

export const CampaignPayoutsTableRow: FC<CampaignPayoutsTableRowProps> = ({ rowNumber, row }) => (
  <TableRow hover tabIndex={-1}>
    {/* row */}
    <TableCell align="left">
      <Typography variant="body2">{rowNumber}</Typography>
    </TableCell>

    {/* cryptocurrency */}
    <TableCell align="left">
      <ShowWithLogo
        url={row.currency_meta?.logo_url}
        name={row.currency_meta?.persian_name ?? row.currency_type}
        code={row.currency_type}
      />
    </TableCell>

    {/* received amount */}
    <TableCell align="left">
      <ShowCurrency value={row.amount} currencyType={row.currency_type} />
    </TableCell>

    {/* the beneficiary — the same user the panel is open on, named as the payout
        records them */}
    <TableCell align="left">
      <Stack direction="column">
        <Typography variant="body2" noWrap>
          {fullNameCreator(row.user.first_name, row.user.last_name)}
        </Typography>
        <Typography variant="caption" dir="ltr" sx={{ color: 'text.secondary' }}>
          {row.user.phone_number}
        </Typography>
      </Stack>
    </TableCell>

    {/* campaign */}
    <TableCell align="left">
      <Typography variant="body2">{row.campaign.name}</Typography>
    </TableCell>

    {/* receive date */}
    <TableCell align="left">
      <Typography variant="body2">{toJalali(row.created_at)}</Typography>
    </TableCell>
  </TableRow>
);
