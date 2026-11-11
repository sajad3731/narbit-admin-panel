import type { ServiceRequestStatusType } from '@/api/generated/api';
import type { ChipProps } from '@mui/material/Chip';

// Imported as values: each is a const object listing the enum's members.
import {
  GiftCardCategoryType,
  GiftCardDiscountAudienceType,
  GiftCardDiscountTargetType,
  GiftCardDiscountUserActionType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType as CatalogueStatusType,
  ServiceRequestStatusType as ServiceRequestStatus,
} from '@/api/generated/api';

// ----------------------------------------------------------------------

/** Spec §1 default for `CARD_SERVICES__SLA_ALERT_MINUTES`, used without the reports role. */
export const DEFAULT_SLA_MINUTES = 60;
/** The age turns amber at this share of the SLA, ahead of the red breach. */
export const SLA_WARNING_RATIO = 0.75;
export const QUEUE_POLL_MS = 30_000;
export const QUEUE_KIND_GIFT_CARD = 'GIFT_CARD';
export const REVEAL_VISIBLE_SECONDS = 60;
export const DEFAULT_FEE_RATE_PERCENT = '2.5';
export const DEFAULT_MAX_QUANTITY = 10;
/** The API's page-size ceiling; regions and amounts are short lists shown whole. */
export const MAX_PAGE_SIZE = 100;

export const OPEN_STATUSES: ServiceRequestStatusType[] = [
  ServiceRequestStatus.PENDING,
  ServiceRequestStatus.IN_PROGRESS,
];

export const SERVICE_REQUEST_STATUSES = Object.values(ServiceRequestStatus);
export const CATEGORIES = Object.values(GiftCardCategoryType);
export const CATALOGUE_STATUSES = Object.values(CatalogueStatusType);

export const DISCOUNT_TARGETS = Object.values(GiftCardDiscountTargetType);
export const DISCOUNT_AUDIENCES = Object.values(GiftCardDiscountAudienceType);
/** Also the cap on condition rows: the API takes each action at most once. */
export const DISCOUNT_USER_ACTIONS = Object.values(GiftCardDiscountUserActionType);
export const DISCOUNT_CODE_LENGTH = 8;

export const STATUS_CHIP: Record<ServiceRequestStatusType, ChipProps['color']> = {
  PENDING: 'warning',
  IN_PROGRESS: 'info',
  COMPLETED: 'success',
  PARTIALLY_COMPLETED: 'secondary',
  REJECTED: 'error',
  CANCELED: 'default',
};
