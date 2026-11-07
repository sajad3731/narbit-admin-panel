import type { Permission } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------
// TODO(backoffice): names follow the `{tag}:{method}:{slug}` rule of
// scripts/gen-permissions.mjs, applied to the provisional paths in api/endpoints.ts;
// the path-parameter names are guesses. Spec §6 also names `card_service:reveal`.
// Once the routes are in the OpenAPI spec, run `yarn gen:api` and replace GC_PERM
// with the generated `PERM.*` keys. Until then no real admin holds these roles, so
// every gift card screen stays hidden.

const role = (name: string) => name as Permission;
const route = (method: string, slug: string) =>
  role(`card_service:${method}:api-v1-admin-card-services-${slug}`);

export const GC_PERM = {
  searchBrands: route('get', 'gift-card-brands'),
  getBrand: route('get', 'gift-card-brands-gift_card_brand_uuid'),
  createBrand: route('post', 'gift-card-brands'),
  updateBrand: route('patch', 'gift-card-brands-gift_card_brand_uuid'),
  deleteBrand: route('delete', 'gift-card-brands-gift_card_brand_uuid'),
  searchProducts: route('get', 'gift-card-brands-gift_card_brand_uuid-products'),
  getProduct: route('get', 'gift-card-products-gift_card_product_uuid'),
  createProduct: route('post', 'gift-card-brands-gift_card_brand_uuid-products'),
  updateProduct: route('patch', 'gift-card-products-gift_card_product_uuid'),
  deleteProduct: route('delete', 'gift-card-products-gift_card_product_uuid'),
  searchDenominations: route('get', 'gift-card-products-gift_card_product_uuid-denominations'),
  createDenomination: route('post', 'gift-card-products-gift_card_product_uuid-denominations'),
  updateDenomination: route('patch', 'gift-card-denominations-gift_card_denomination_uuid'),
  deleteDenomination: route('delete', 'gift-card-denominations-gift_card_denomination_uuid'),
  searchQueue: route('get', 'queue'),
  getOrder: route('get', 'gift-card-orders-gift_card_order_uuid'),
  claimOrder: route('post', 'gift-card-orders-gift_card_order_uuid-claim'),
  releaseOrder: route('post', 'gift-card-orders-gift_card_order_uuid-release'),
  completeOrder: route('post', 'gift-card-orders-gift_card_order_uuid-complete'),
  rejectOrder: route('post', 'gift-card-orders-gift_card_order_uuid-reject'),
  voidCode: route('post', 'gift-card-codes-gift_card_code_uuid-void'),
  addCode: route('post', 'gift-card-orders-gift_card_order_uuid-codes'),
  revealCode: role('card_service:reveal'),
  viewReports: route('get', 'reports-orders-per-day'),
} as const;

/** Lets the dev-only mock show the screens; always empty in a build. */
export const GIFT_CARD_MOCK_ROLES: Permission[] =
  import.meta.env.DEV && import.meta.env.VITE_GIFT_CARDS_MOCK === 'true'
    ? Object.values(GC_PERM)
    : [];
