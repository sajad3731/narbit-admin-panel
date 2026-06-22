import type { Domain } from '@/auth/roles';

import { Navigate } from 'react-router';

import { paths } from '@/routes/paths';

import { AccessForbidden } from '@/pages/error/403';

import { useRoles } from '@/auth/context/use-roles';

// ----------------------------------------------------------------------
// Landing route (`/`). Sends the user to the first section they can reach so a
// non-`user` admin isn't dropped onto the (guarded) users page. Order defines
// precedence. Keep domains aligned with the route guards in dashboard.tsx.

const HOME_SECTIONS: { domain: Domain; path: string }[] = [
  { domain: 'user', path: paths.users.root },
  { domain: 'fiat', path: paths.financial.accountToAccount },
  { domain: 'otc', path: paths.financial.inventory.root },
  { domain: 'content', path: paths.content.categories.root },
  { domain: 'notification', path: paths.configs.notifications },
  { domain: 'admin', path: paths.configs.root },
];

export const HomeRedirect = () => {
  const { canReadDomain } = useRoles();

  const target = HOME_SECTIONS.find((section) => canReadDomain(section.domain));

  if (!target) return <AccessForbidden />;

  return <Navigate to={target.path} replace />;
};
