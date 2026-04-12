import { type FC, useState, useEffect, type ReactNode } from 'react';

export type UseGuardProps = {
  children: ReactNode;
  role: string;
};

export const UseGuard: FC<UseGuardProps> = ({ children, role }) => {
  const [hasAccess, setHasAccess] = useState(false);

  const userRole: string = '';

  useEffect(() => {
    if (!role || !userRole) {
      setHasAccess(false);
      return;
    }
    if (role === userRole) {
      setHasAccess(true);
    }
  }, [hasAccess, userRole, role]);

  if (hasAccess) {
    return <>{children}</>;
  } else {
    // eslint-disable-next-line react/jsx-no-useless-fragment
    return <></>;
  }
};
