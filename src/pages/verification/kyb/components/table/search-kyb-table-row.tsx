import { memo, type FC } from 'react';

import { TableCell, TableRow, Typography } from '@mui/material';

import { TChip } from '@/components/translated-chip';
import { LegalIdentityStatusChipMapper } from '@/constants/chips';
import type { MappedSearchKyb } from '@/domains/verification/kyb/mappers/search-kyb.mapper';
import { toJalali } from '@/utils/date';

// ----------------------------------------------------------------------

type SearchKybTableRowProps = {
  rowNumber: number;
  row: MappedSearchKyb;
  onRowAction?: () => void;
};

const SearchKybTableRowBase: FC<SearchKybTableRowProps> = ({ rowNumber, row, onRowAction }) => (
  <TableRow
    hover
    tabIndex={-1}
    onClick={(e) => {
      // e.preventDefault();
      // e.stopPropagation();
      // Drop focus from the focusable SimpleBar scroll wrapper before the dialog
      // opens, so MUI doesn't apply aria-hidden to an element that still holds focus.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      onRowAction?.();
    }}
    sx={{ cursor: onRowAction ? 'pointer' : 'default' }}
  >
    {/* row */}
    <TableCell align="left">
      <Typography variant="body2">{rowNumber}</Typography>
    </TableCell>
    {/* company name */}
    <TableCell align="left">
      <Typography variant="body2">{row.name}</Typography>
    </TableCell>
    {/* representative name */}
    <TableCell align="left">
      <Typography variant="body2">{row.representative_name}</Typography>
    </TableCell>
    {/* phone number */}
    <TableCell align="left">
      <Typography variant="body2" dir="ltr">
        {row.phone}
      </Typography>
    </TableCell>
    {/* created_at */}
    <TableCell align="left">
      <Typography variant="body2">{toJalali(row.created_at)}</Typography>
    </TableCell>
    {/* status */}
    <TableCell align="left">
      <TChip {...LegalIdentityStatusChipMapper[row.status_type]} />
    </TableCell>
  </TableRow>
);

export const SearchKybTableRow = memo(SearchKybTableRowBase);
