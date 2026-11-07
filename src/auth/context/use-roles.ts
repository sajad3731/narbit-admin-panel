import type { Permission } from '@/auth/permissions.generated';
import type { Domain } from '@/auth/roles';

import { useMemo } from 'react';

import { hasDomainRead, hasDomainWrite } from '@/auth/roles';
import { GIFT_CARD_MOCK_ROLES } from '@/domains/gift-cards/permissions';

import { useAuthContext } from './use-auth-context';

export const useRoles = () => {
  const { roles } = useAuthContext();

  const roleSet = useMemo(() => new Set<string>([...roles, ...GIFT_CARD_MOCK_ROLES]), [roles]);

  return useMemo(
    () => ({
      roles,
      hasRole: (role: string) => roleSet.has(role),
      hasAnyRole: (allowedRoles: string[]) => allowedRoles.some((r) => roleSet.has(r)),

      // Element-level: exact endpoint permission (use the generated PERM map).
      can: (perm: Permission) => roleSet.has(perm),
      canAny: (perms: Permission[]) => perms.some((p) => roleSet.has(p)),
      canAll: (perms: Permission[]) => perms.every((p) => roleSet.has(p)),

      // Routing-level: domain composite (or any granular role in the domain).
      canReadDomain: (domain: Domain) => hasDomainRead(roles, domain),
      canWriteDomain: (domain: Domain) => hasDomainWrite(roles, domain),
    }),
    [roles, roleSet]
  );
};
