import type { FC } from 'react';

import { useUsers } from 'src/domains/users/hooks/useUsers';

const Users: FC = () => {
  const { data } = useUsers();

  console.log('data: ', data);

  return <>Users</>;
};

export default Users;
