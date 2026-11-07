import type { ServiceRequestStatusType } from '@/domains/gift-cards/api/types';

import { OPEN_STATUSES } from '@/domains/gift-cards/constants';

// ----------------------------------------------------------------------

export interface QueueFiltersValues extends Record<string, unknown> {
  status_types: ServiceRequestStatusType[];
  created_at_from: unknown;
  created_at_to: unknown;
  assigned_to_me: boolean;
}

/** The working view: what still needs an operator. */
export const queueFiltersDefaults: QueueFiltersValues = {
  status_types: OPEN_STATUSES,
  created_at_from: null,
  created_at_to: null,
  assigned_to_me: false,
};
