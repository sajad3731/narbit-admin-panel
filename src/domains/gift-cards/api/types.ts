import type { KYCLevelType } from '@/api/generated/api';

// ----------------------------------------------------------------------
// TODO(backoffice): hand-written from spec rev 2 §2, §7.1, §7.2, §7.4 and the
// data-model changes (rev 2), because /api/v1/admin/card-services is not in the
// OpenAPI spec yet. Once it is, run `yarn gen:api`, delete this file and import
// the generated types. Enum values mirror narbit-domain-lib card_service_types.py.

export const ServiceRequestStatusType = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  PARTIALLY_COMPLETED: 'PARTIALLY_COMPLETED',
  REJECTED: 'REJECTED',
  CANCELED: 'CANCELED',
} as const;
export type ServiceRequestStatusType =
  (typeof ServiceRequestStatusType)[keyof typeof ServiceRequestStatusType];

export const ServiceRequestEventType = {
  CREATED: 'CREATED',
  CLAIMED: 'CLAIMED',
  RELEASED: 'RELEASED',
  CANCELED: 'CANCELED',
  COMPLETED: 'COMPLETED',
  PARTIALLY_COMPLETED: 'PARTIALLY_COMPLETED',
  REJECTED: 'REJECTED',
  CODE_ADDED: 'CODE_ADDED',
  CODE_VOIDED: 'CODE_VOIDED',
} as const;
export type ServiceRequestEventType =
  (typeof ServiceRequestEventType)[keyof typeof ServiceRequestEventType];

export type ServiceRequestActorType = 'USER' | 'ADMIN' | 'SYSTEM';

export const GiftCardCategoryType = {
  GAMES: 'GAMES',
  APPS: 'APPS',
  ENTERTAINMENT: 'ENTERTAINMENT',
  SHOPPING: 'SHOPPING',
  TRAVEL: 'TRAVEL',
} as const;
export type GiftCardCategoryType = (typeof GiftCardCategoryType)[keyof typeof GiftCardCategoryType];

export const CatalogueStatusType = { ACTIVE: 'ACTIVE', INACTIVE: 'INACTIVE' } as const;
export type CatalogueStatusType = (typeof CatalogueStatusType)[keyof typeof CatalogueStatusType];

/** Money and rates are decimal strings; never do float arithmetic on them. */
export type DecimalString = string;

export interface SearchParams {
  page?: number;
  page_size?: number;
  sort_field?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface Paginated<T> {
  items: T[];
  total_count: number;
}

// ---- Catalogue (§7.1) -------------------------------------------------

export interface GiftCardBrandDTO {
  gift_card_brand_uuid: string;
  name: string;
  name_fa: string;
  category_type: GiftCardCategoryType;
  logo_file_uuid: string | null;
  logo_url: string | null;
  redemption_instructions_fa: string;
  display_position: number;
  is_bestseller: boolean;
  status_type: CatalogueStatusType;
  product_count: number;
}

export interface SearchBrandsParams extends SearchParams {
  search?: string;
  category_types?: GiftCardCategoryType[];
  status_types?: CatalogueStatusType[];
}

export interface BrandInput {
  name: string;
  name_fa: string;
  category_type: GiftCardCategoryType;
  logo_file_uuid: string | null;
  redemption_instructions_fa: string;
  display_position: number;
  is_bestseller: boolean;
}

export interface GiftCardProductDTO {
  gift_card_product_uuid: string;
  gift_card_brand_uuid: string;
  country_code: string;
  currency_code: string;
  region_warning_fa: string | null;
  fee_rate: DecimalString;
  display_position: number;
  status_type: CatalogueStatusType;
  denomination_count: number;
}

export interface ProductInput {
  country_code: string;
  currency_code: string;
  region_warning_fa: string | null;
  fee_rate: DecimalString;
  display_position: number;
}

export interface GiftCardDenominationDTO {
  gift_card_denomination_uuid: string;
  gift_card_product_uuid: string;
  face_value: DecimalString;
  price_usdt: DecimalString;
  max_quantity_per_order: number;
  display_position: number;
  status_type: CatalogueStatusType;
}

export interface DenominationInput {
  face_value: DecimalString;
  price_usdt: DecimalString;
  max_quantity_per_order: number;
  display_position: number;
}

export interface UploadedLogoDTO {
  file_uuid: string;
  url: string;
}

// ---- Queue and orders (§7.2) ------------------------------------------

export interface OrderUserDTO {
  user_uuid: string;
  first_name: string | null;
  last_name: string | null;
  phone_number: string | null;
  kyc_level_type: KYCLevelType;
}

export interface QueueItemDTO {
  request_uuid: string;
  /** Optimistic lock: echoed back on every command, see `order.version`. */
  version: number;
  order_number: string;
  created_at: string;
  completed_at: string | null;
  user: OrderUserDTO;
  brand_name: string;
  country_code: string;
  currency_code: string;
  face_value: DecimalString;
  quantity: number;
  total_usdt: DecimalString;
  status_type: ServiceRequestStatusType;
  assigned_admin: string | null;
}

export interface QueueDTO extends Paginated<QueueItemDTO> {
  /** `CARD_SERVICES__SLA_ALERT_MINUTES`; the client falls back to 60. */
  sla_minutes?: number;
}

export interface SearchQueueParams extends SearchParams {
  kinds?: string[];
  status_types?: ServiceRequestStatusType[];
  created_at_from?: string | null;
  created_at_to?: string | null;
  assigned_admin?: string;
}

/** Masked: the plain code, PIN and link only ever arrive from the reveal call. */
export interface GiftCardCodeDTO {
  gift_card_code_uuid: string;
  code_last4: string;
  has_pin: boolean;
  has_link: boolean;
  expires_at: string | null;
  entered_by_admin: string;
  created_at: string;
  voided_at: string | null;
  voided_by_admin: string | null;
  void_reason: string | null;
}

export interface GiftCardOrderDTO {
  gift_card_order_uuid: string;
  order_number: string;
  version: number;
  user: OrderUserDTO;
  brand_name: string;
  country_code: string;
  currency_code: string;
  face_value: DecimalString;
  quantity: number;
  unit_price_usdt: DecimalString;
  fee_rate: DecimalString;
  fee_usdt: DecimalString;
  total_usdt: DecimalString;
  delivered_quantity: number;
  settled_usdt: DecimalString | null;
  refunded_usdt: DecimalString | null;
  status_type: ServiceRequestStatusType;
  assigned_admin: string | null;
  claimed_at: string | null;
  completed_at: string | null;
  reject_reason: string | null;
  cost_usdt: DecimalString | null;
  provider_name: string | null;
  provider_reference: string | null;
  admin_note: string | null;
  created_at: string;
  codes: GiftCardCodeDTO[];
}

export interface ServiceRequestEventDTO {
  service_request_event_uuid: string;
  event_type: ServiceRequestEventType;
  from_status_type: ServiceRequestStatusType | null;
  to_status_type: ServiceRequestStatusType;
  actor_type: ServiceRequestActorType;
  actor_admin_username: string | null;
  reason: string | null;
  /** Never carries a code, PIN or link (data-model changes §E). */
  payload: Record<string, unknown> | null;
  created_at: string;
}

export interface CodeInput {
  code: string;
  pin?: string | null;
  link?: string | null;
  expires_at?: string | null;
}

export interface CompleteOrderInput {
  version: number;
  codes: CodeInput[];
  cost_usdt?: DecimalString | null;
  provider_name?: string | null;
  provider_reference?: string | null;
  admin_note?: string | null;
}

export interface RevealedCodeDTO {
  code: string;
  pin: string | null;
  link: string | null;
}

// ---- Reports (§7.4) ---------------------------------------------------

export interface ReportRangeParams {
  from?: string | null;
  to?: string | null;
}

export interface OrdersPerDayRowDTO {
  date: string;
  counts: Partial<Record<ServiceRequestStatusType, number>>;
}

export interface MarginRowDTO {
  brand_name: string;
  country_code: string;
  order_count: number;
  revenue_usdt: DecimalString;
  cost_usdt: DecimalString;
  margin_usdt: DecimalString;
  /** Orders completed without `cost_usdt`; their margin is overstated. */
  orders_without_cost: number;
}

export interface QueueAgeBucketDTO {
  /** Inclusive lower bound in minutes. */
  from_minutes: number;
  /** Exclusive upper bound in minutes; null for the open-ended last bucket. */
  to_minutes: number | null;
  pending_count: number;
  in_progress_count: number;
}

export interface QueueAgeDTO {
  open_count: number;
  oldest_created_at: string | null;
  buckets: QueueAgeBucketDTO[];
}
