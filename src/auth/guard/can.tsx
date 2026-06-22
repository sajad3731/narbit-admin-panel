import type { Permission } from '@/auth/permissions.generated';

import { useRoles } from '@/auth/context/use-roles';

// ----------------------------------------------------------------------
// Element-level guard. Renders children only if the user holds the required
// endpoint permission(s). Use `PERM.*` from the generated map:
//
//   <Can perm={PERM.recordTopupApiV1AdminOtcProviderInventoryMovementsTopupPost}>
//     <TopupButton />
//   </Can>

type CanProps = {
  /** Single permission that must be held. */
  perm?: Permission;
  /** At least one of these must be held. */
  anyOf?: Permission[];
  /** All of these must be held. */
  allOf?: Permission[];
  /** Rendered when access is denied (defaults to nothing). */
  fallback?: React.ReactNode;
  children: React.ReactNode;
};

export const Can: React.FC<CanProps> = ({ perm, anyOf, allOf, fallback = null, children }) => {
  const { can, canAny, canAll } = useRoles();

  const allowed =
    (perm ? can(perm) : true) &&
    (anyOf ? canAny(anyOf) : true) &&
    (allOf ? canAll(allOf) : true);

  return <>{allowed ? children : fallback}</>;
};
