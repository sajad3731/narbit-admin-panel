import type { Permission } from '@/auth/permissions.generated';

import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

/**
 * The reveal endpoint demands this bundle role on top of its own endpoint role
 * (backend scripts/sync-roles.py), and bundle names are not in the OpenAPI spec.
 */
const CARD_SERVICE_REVEAL_ROLE = 'card_service:reveal' as Permission;

export const REVEAL_PERMS: Permission[] = [
  PERM.cardServiceRevealGiftCardCode,
  CARD_SERVICE_REVEAL_ROLE,
];
