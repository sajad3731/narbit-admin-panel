import type { FC } from 'react';

import { ChevronLeft } from 'lucide-react';

import { IconButton, Stack, TableCell, TableRow, Typography } from '@mui/material';

import { toJalali } from '@/utils/date';
import { fullNameCreator } from '@/utils/string';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

/**
 * One line of either campaign-users tab. The two lists have no endpoint yet, so
 * the row takes the four values it draws rather than a DTO — once the referee /
 * referrer search lands, its rows are handed over field by field at the call
 * site and the names stay the API's own there.
 */
export interface UserListRowProps {
  /** Where the row goes when clicked. */
  userUuid: string;
  firstName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  /** Referee: when the reward arrived. Referrer: their first one. */
  receivedAt?: string | null;
}

export const UserListRow: FC<UserListRowProps> = ({
  userUuid,
  firstName,
  lastName,
  phoneNumber,
  receivedAt,
}) => {
  const { push } = useRouter();

  const goToUserDetailsPage = () => {
    push(paths.users.details.replace(':id', userUuid));
  };

  return (
    <TableRow
      hover
      sx={{ height: 80, '& td': { borderBottomStyle: 'dashed' }, cursor: 'pointer' }}
      className="ss02"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        goToUserDetailsPage();
      }}
    >
      <TableCell>
        <Stack direction="column">
          <Typography variant="subtitle2" noWrap>
            {fullNameCreator(firstName, lastName)}
          </Typography>
          <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
            {phoneNumber}
          </Typography>
        </Stack>
      </TableCell>
      <TableCell dir="ltr" align="center">
        {toJalali(receivedAt, 'YYYY/MM/DD HH:mm')}
      </TableCell>
      {/* The whole row is the link; the chevron only says so. */}
      <TableCell align="center" sx={{ width: 56 }}>
        <IconButton size="small" tabIndex={-1} aria-hidden>
          <ChevronLeft size={18} />
        </IconButton>
      </TableCell>
    </TableRow>
  );
};
