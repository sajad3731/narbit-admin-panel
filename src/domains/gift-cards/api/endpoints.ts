import type {
  AppendGiftCardDiscountCodeAudienceOutputDTOV1,
  CompleteGiftCardOrderRestInputDTOV1,
  CreateGiftCardDiscountCodeRestInputDTOV1,
  GiftCardCodeRestInputDTOV1,
  GiftCardDiscountCodeOutputDTOV1,
  GiftCardOrderDetailOutputDTOV1,
  RevealGiftCardCodeOutputDTOV1,
  UpdateGiftCardDiscountCodeRestInputDTOV1,
} from '@/api/generated/api';

import { axiosInstance } from '@/api/client/axios';

// ----------------------------------------------------------------------
// Every other card-service call is the generated `cardService*` function. These stay
// here because the generated functions cannot carry `silentStatuses`, and the reveal
// because its result must never pass through react-query.

const BASE = '/api/v1/admin/card-services';

/**
 * Order commands race other operators and the user, so a 409 is an expected outcome
 * handled by `useOrderMutation` (or on the row, for a duplicate code), not a generic
 * error toast.
 */
const orderCommand = (url: string, data?: unknown) =>
  axiosInstance<GiftCardOrderDetailOutputDTOV1>({
    url: `${BASE}${url}`,
    method: 'POST',
    data,
    silentStatuses: [409],
  });

export const claimOrder = (id: string) => orderCommand(`/gift-card-orders/${id}/claim`);

export const releaseOrder = (id: string) => orderCommand(`/gift-card-orders/${id}/release`);

export const forceReleaseOrder = (id: string, reason: string) =>
  orderCommand(`/gift-card-orders/${id}/force-release`, { reason });

export const completeOrder = (id: string, data: CompleteGiftCardOrderRestInputDTOV1) =>
  orderCommand(`/gift-card-orders/${id}/complete`, data);

export const rejectOrder = (id: string, reject_reason: string) =>
  orderCommand(`/gift-card-orders/${id}/reject`, { reject_reason });

export const voidCode = (codeId: string, void_reason: string) =>
  orderCommand(`/gift-card-codes/${codeId}/void`, { void_reason });

export const addCode = (orderId: string, code: GiftCardCodeRestInputDTOV1) =>
  orderCommand(`/gift-card-orders/${orderId}/codes`, code);

/**
 * Called directly from the code row, never through `useQuery` or `useMutation`: the
 * plain code must not reach react-query's cache. It lives in that row's state for the
 * 60 seconds it is on screen.
 */
export const revealCode = (codeId: string, reason: string) =>
  axiosInstance<RevealGiftCardCodeOutputDTOV1>({
    url: `${BASE}/gift-card-codes/${codeId}/reveal`,
    method: 'POST',
    data: { reason },
  });

// ----------------------------------------------------------------------
// Discount codes. A 400 or 409 here names a field of the form (a taken code, a rate out
// of range, an archived brand), so the form puts the server's message under that field
// instead of letting the interceptor toast it.

const DISCOUNT_CODES = `${BASE}/gift-card-discount-codes`;
const FORM_HANDLED = [400, 409];

export const createDiscountCode = (data: CreateGiftCardDiscountCodeRestInputDTOV1) =>
  axiosInstance<GiftCardDiscountCodeOutputDTOV1>({
    url: DISCOUNT_CODES,
    method: 'POST',
    data,
    silentStatuses: FORM_HANDLED,
  });

export const updateDiscountCode = (id: string, data: UpdateGiftCardDiscountCodeRestInputDTOV1) =>
  axiosInstance<GiftCardDiscountCodeOutputDTOV1>({
    url: `${DISCOUNT_CODES}/${id}`,
    method: 'PUT',
    data,
    silentStatuses: FORM_HANDLED,
  });

/** The upload dialog shows a refused file (wrong audience type, unreadable CSV) in place. */
export const appendDiscountAudience = (id: string, file: File) => {
  const data = new FormData();
  data.append('audience_file', file);

  return axiosInstance<AppendGiftCardDiscountCodeAudienceOutputDTOV1>({
    url: `${DISCOUNT_CODES}/${id}/audience`,
    method: 'POST',
    data,
    silentStatuses: [400],
  });
};
