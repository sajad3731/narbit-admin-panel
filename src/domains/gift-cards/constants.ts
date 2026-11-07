import type { ChipProps } from '@mui/material/Chip';

import { CatalogueStatusType, GiftCardCategoryType, ServiceRequestStatusType } from './api/types';

// ----------------------------------------------------------------------

/** Spec §1 default for `CARD_SERVICES__SLA_ALERT_MINUTES`. */
export const DEFAULT_SLA_MINUTES = 60;
/** The age turns amber at this share of the SLA, ahead of the red breach. */
export const SLA_WARNING_RATIO = 0.75;
export const QUEUE_POLL_MS = 30_000;
export const REVEAL_VISIBLE_SECONDS = 60;
export const DEFAULT_FEE_RATE_PERCENT = '2.5';
export const DEFAULT_MAX_QUANTITY = 10;

export const OPEN_STATUSES: ServiceRequestStatusType[] = [
  ServiceRequestStatusType.PENDING,
  ServiceRequestStatusType.IN_PROGRESS,
];

export const SERVICE_REQUEST_STATUSES = Object.values(ServiceRequestStatusType);
export const CATEGORIES = Object.values(GiftCardCategoryType);
export const CATALOGUE_STATUSES = Object.values(CatalogueStatusType);

export const STATUS_CHIP: Record<ServiceRequestStatusType, ChipProps['color']> = {
  PENDING: 'warning',
  IN_PROGRESS: 'info',
  COMPLETED: 'success',
  PARTIALLY_COMPLETED: 'secondary',
  REJECTED: 'error',
  CANCELED: 'default',
};
