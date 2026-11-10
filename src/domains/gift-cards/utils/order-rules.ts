import type { GiftCardOrderDetailOutputDTOV1 } from '@/api/generated/api';

// ----------------------------------------------------------------------

/**
 * Taking an order from another operator. Without the current username nobody can say
 * the order is someone else's, so the action stays hidden.
 */
export const canForceRelease = (
  order: Pick<GiftCardOrderDetailOutputDTOV1, 'status_type' | 'assigned_admin'>,
  username: string | null | undefined,
  hasPermission: boolean
) =>
  hasPermission &&
  order.status_type === 'IN_PROGRESS' &&
  Boolean(username) &&
  Boolean(order.assigned_admin) &&
  order.assigned_admin !== username;
