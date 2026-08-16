import type { FC } from 'react';

import { Skeleton } from '@mui/material';

import { UsernameLink } from '@/components/username-link';

import { useUser } from '@/domains/user/hooks/useUser';

// ----------------------------------------------------------------------

interface UserNameCellProps {
  userId?: string | null;
}

/**
 * Crypto rows carry a user uuid and nothing else, so the person behind the
 * transaction is looked up here, one query per row. React Query keeps each user
 * cached under their own key, so the rows a user repeats on — and the details
 * modal that opens from them — all read the same fetch.
 */
export const UserNameCell: FC<UserNameCellProps> = ({ userId }) => {
  const { data: user, isFetching } = useUser(userId);

  if (isFetching) return <Skeleton variant="text" width={80} />;

  return (
    <UsernameLink
      id={userId ?? undefined}
      firstName={user?.firstName}
      lastName={user?.lastName}
      tooltip
    />
  );
};
