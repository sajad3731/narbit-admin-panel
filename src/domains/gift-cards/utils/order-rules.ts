import type { GiftCardOrderDetailOutputDTOV1, ServiceRequestStatusType } from '@/api/generated/api';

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

// ----------------------------------------------------------------------

const isPositive = (value: string | number | null | undefined) => Number(value) > 0;

/**
 * Orders from before the value added tax carry a zero rate and a zero amount. Their tax
 * rows are left out, the way discount rows are for an order without a code.
 */
export const hasTax = (order: { tax_rate?: string | null; tax_usdt?: string | null }) =>
  isPositive(order.tax_rate) || isPositive(order.tax_usdt);

export const hasDiscount = (order: { discount_usdt?: string | null }) =>
  isPositive(order.discount_usdt);

const SETTLED_STATUSES: ServiceRequestStatusType[] = [
  'COMPLETED',
  'PARTIALLY_COMPLETED',
  'REJECTED',
];

/** The order has been closed by an operator, so its settled and refunded amounts are final. */
export const isSettledStatus = (status: ServiceRequestStatusType) =>
  SETTLED_STATUSES.includes(status);
