import type { Permission } from '@/auth/permissions.generated';

import { AccessForbidden } from '@/pages/error/403';

import { useRoles } from '@/auth/context/use-roles';

// ----------------------------------------------------------------------
// Routing-level guard keyed to a SPECIFIC endpoint permission (rather than a
// coarse domain). The unauthorized user never mounts the page and sees the 403
// instead — so a write-only role can't open a read page and direct-URL access
// matches button visibility. Pass `anyOf`/`allOf` for routes that read several
// endpoints.
//
//   { element: <PermGuard perm={PERM.userSearchUsers}><Outlet /></PermGuard> }

type PermGuardProps = {
  /** Single permission that must be held. */
  perm?: Permission;
  /** At least one of these must be held. */
  anyOf?: Permission[];
  /** All of these must be held. */
  allOf?: Permission[];
  children: React.ReactNode;
};

export const PermGuard: React.FC<PermGuardProps> = ({ perm, anyOf, allOf, children }) => {
  const { can, canAny, canAll } = useRoles();

  const allowed =
    (perm ? can(perm) : true) && (anyOf ? canAny(anyOf) : true) && (allOf ? canAll(allOf) : true);

  if (!allowed) return <AccessForbidden />;

  return <>{children}</>;
};
