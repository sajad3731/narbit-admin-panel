import type { AxiosAdapter, AxiosRequestConfig } from 'axios';
import type {
  BrandInput,
  CodeInput,
  CompleteOrderInput,
  DenominationInput,
  GiftCardBrandDTO,
  GiftCardCodeDTO,
  GiftCardDenominationDTO,
  GiftCardOrderDTO,
  GiftCardProductDTO,
  MarginRowDTO,
  OrdersPerDayRowDTO,
  Paginated,
  ProductInput,
  QueueAgeDTO,
  QueueDTO,
  ReportRangeParams,
  RevealedCodeDTO,
  SearchBrandsParams,
  SearchQueueParams,
  ServiceRequestEventDTO,
  UploadedLogoDTO,
} from './types';

import { axiosInstance } from '@/api/client/axios';

// ----------------------------------------------------------------------
// TODO(backoffice): §7.1 only says "CRUD", and order detail, events, admin reveal,
// logo upload and the report endpoints are not in §7 at all. Every path, query and
// body here is therefore provisional: confirm it against the backoffice contract,
// then replace this file with the generated `card_service*` functions.

const BASE = '/api/v1/admin/card-services';

/**
 * Dev-only mock (`VITE_GIFT_CARDS_MOCK=true`). It plugs in as an axios adapter, so
 * these URLs, the auth header and the error interceptor all run as they will
 * against the real backend. `import.meta.env.DEV` is `false` in a build, which
 * drops the dynamic import and keeps the mock out of the bundle.
 */
const mockAdapter: AxiosAdapter | undefined =
  import.meta.env.DEV && import.meta.env.VITE_GIFT_CARDS_MOCK === 'true'
    ? async (config) => (await import('./mock/adapter')).mockAdapter(config)
    : undefined;

const request = <T>(config: AxiosRequestConfig) =>
  axiosInstance<T>(mockAdapter ? { ...config, adapter: mockAdapter } : config);

/**
 * Order commands race other operators and the user, so a 409 is an expected
 * outcome handled by `useOrderMutation` (or on the exact row, for a duplicate
 * code), not a generic error toast.
 */
const orderCommand = <T>(url: string, data: unknown) =>
  request<T>({ url: `${BASE}${url}`, method: 'POST', data, silentStatuses: [409] });

// ---- Catalogue --------------------------------------------------------

export const searchBrands = (params: SearchBrandsParams, signal?: AbortSignal) =>
  request<Paginated<GiftCardBrandDTO>>({
    url: `${BASE}/gift-card-brands`,
    method: 'GET',
    params,
    signal,
  });

export const getBrand = (id: string, signal?: AbortSignal) =>
  request<GiftCardBrandDTO>({ url: `${BASE}/gift-card-brands/${id}`, method: 'GET', signal });

export const createBrand = (data: BrandInput) =>
  request<GiftCardBrandDTO>({ url: `${BASE}/gift-card-brands`, method: 'POST', data });

export const updateBrand = (id: string, data: Partial<GiftCardBrandDTO>) =>
  request<GiftCardBrandDTO>({ url: `${BASE}/gift-card-brands/${id}`, method: 'PATCH', data });

export const deleteBrand = (id: string) =>
  request<void>({ url: `${BASE}/gift-card-brands/${id}`, method: 'DELETE' });

export const uploadBrandLogo = (file: File) => {
  const data = new FormData();
  data.append('file', file);
  return request<UploadedLogoDTO>({ url: `${BASE}/gift-card-brands/logo`, method: 'POST', data });
};

export const searchProducts = (brandId: string, signal?: AbortSignal) =>
  request<Paginated<GiftCardProductDTO>>({
    url: `${BASE}/gift-card-brands/${brandId}/products`,
    method: 'GET',
    signal,
  });

export const getProduct = (id: string, signal?: AbortSignal) =>
  request<GiftCardProductDTO>({ url: `${BASE}/gift-card-products/${id}`, method: 'GET', signal });

export const createProduct = (brandId: string, data: ProductInput) =>
  request<GiftCardProductDTO>({
    url: `${BASE}/gift-card-brands/${brandId}/products`,
    method: 'POST',
    data,
  });

export const updateProduct = (id: string, data: Partial<GiftCardProductDTO>) =>
  request<GiftCardProductDTO>({ url: `${BASE}/gift-card-products/${id}`, method: 'PATCH', data });

export const deleteProduct = (id: string) =>
  request<void>({ url: `${BASE}/gift-card-products/${id}`, method: 'DELETE' });

export const searchDenominations = (productId: string, signal?: AbortSignal) =>
  request<Paginated<GiftCardDenominationDTO>>({
    url: `${BASE}/gift-card-products/${productId}/denominations`,
    method: 'GET',
    signal,
  });

export const createDenomination = (productId: string, data: DenominationInput) =>
  request<GiftCardDenominationDTO>({
    url: `${BASE}/gift-card-products/${productId}/denominations`,
    method: 'POST',
    data,
  });

/** A changed `price_usdt` archives the row and inserts a new one (ARAE), so the uuid changes. */
export const updateDenomination = (id: string, data: Partial<GiftCardDenominationDTO>) =>
  request<GiftCardDenominationDTO>({
    url: `${BASE}/gift-card-denominations/${id}`,
    method: 'PATCH',
    data,
  });

export const deleteDenomination = (id: string) =>
  request<void>({ url: `${BASE}/gift-card-denominations/${id}`, method: 'DELETE' });

// ---- Queue and orders -------------------------------------------------

export const searchQueue = (params: SearchQueueParams, signal?: AbortSignal) =>
  request<QueueDTO>({ url: `${BASE}/queue`, method: 'GET', params, signal });

export const getOrder = (id: string, signal?: AbortSignal) =>
  request<GiftCardOrderDTO>({ url: `${BASE}/gift-card-orders/${id}`, method: 'GET', signal });

export const getOrderEvents = (id: string, signal?: AbortSignal) =>
  request<{ items: ServiceRequestEventDTO[] }>({
    url: `${BASE}/gift-card-orders/${id}/events`,
    method: 'GET',
    signal,
  });

export const claimOrder = (id: string, version: number) =>
  orderCommand<GiftCardOrderDTO>(`/gift-card-orders/${id}/claim`, { version });

export const releaseOrder = (id: string, version: number) =>
  orderCommand<GiftCardOrderDTO>(`/gift-card-orders/${id}/release`, { version });

export const completeOrder = (id: string, data: CompleteOrderInput) =>
  orderCommand<GiftCardOrderDTO>(`/gift-card-orders/${id}/complete`, data);

export const rejectOrder = (id: string, version: number, reject_reason: string) =>
  orderCommand<GiftCardOrderDTO>(`/gift-card-orders/${id}/reject`, { version, reject_reason });

export const voidCode = (codeId: string, version: number, void_reason: string) =>
  orderCommand<GiftCardCodeDTO>(`/gift-card-codes/${codeId}/void`, { version, void_reason });

export const addCode = (orderId: string, version: number, code: CodeInput) =>
  orderCommand<GiftCardCodeDTO>(`/gift-card-orders/${orderId}/codes`, { version, ...code });

/**
 * Called directly from the code row, never through `useQuery` or `useMutation`: the
 * plain code must not reach react-query's cache. It lives in that row's state for
 * the 60 seconds it is on screen.
 */
export const revealCode = (codeId: string, reason: string) =>
  request<RevealedCodeDTO>({
    url: `${BASE}/gift-card-codes/${codeId}/reveal`,
    method: 'POST',
    data: { reason },
  });

// ---- Reports ----------------------------------------------------------

export const getOrdersPerDay = (params: ReportRangeParams, signal?: AbortSignal) =>
  request<{ items: OrdersPerDayRowDTO[] }>({
    url: `${BASE}/reports/orders-per-day`,
    method: 'GET',
    params,
    signal,
  });

export const getMarginReport = (params: ReportRangeParams, signal?: AbortSignal) =>
  request<{ items: MarginRowDTO[] }>({
    url: `${BASE}/reports/margin`,
    method: 'GET',
    params,
    signal,
  });

export const getQueueAge = (signal?: AbortSignal) =>
  request<QueueAgeDTO>({ url: `${BASE}/reports/queue-age`, method: 'GET', signal });
