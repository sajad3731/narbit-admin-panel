import type { Domain } from '@/auth/roles';

import { AccessForbidden } from '@/pages/error/403';

import { useRoles } from '@/auth/context/use-roles';

// ----------------------------------------------------------------------
// Routing-level guard. Gate a route subtree by domain — the unauthorized user
// never mounts the page and sees the 403 instead. Reads roles from context.
//
//   { element: <RoleGuard domain="otc"><Outlet /></RoleGuard>, children: [...] }
//
// Pass `domains` (any-of) to allow a subtree shared across several domains.

type RoleGuardProps = {
  domain?: Domain;
  domains?: Domain[];
  /** Require write access rather than read (rarely needed at the route level). */
  requireWrite?: boolean;
  children: React.ReactNode;
};

export const RoleGuard: React.FC<RoleGuardProps> = ({
  domain,
  domains,
  requireWrite = false,
  children,
}) => {
  const { canReadDomain, canWriteDomain } = useRoles();

  const list = domains ?? (domain ? [domain] : []);
  const check = requireWrite ? canWriteDomain : canReadDomain;
  const allowed = list.some((d) => check(d));

  if (!allowed) return <AccessForbidden />;

  return <>{children}</>;
};
