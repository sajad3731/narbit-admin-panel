import type { ServiceRequestStatusType } from '@/api/generated/api';

import { ServiceRequestStatusType as ServiceRequestStatus } from '@/api/generated/api';

// ----------------------------------------------------------------------

export interface QueueFiltersValues extends Record<string, unknown> {
  status_types: ServiceRequestStatusType[];
  created_at_from: unknown;
  created_at_to: unknown;
  assigned_to_me: boolean;
}

/** The working view: orders nobody has claimed yet. */
export const queueFiltersDefaults: QueueFiltersValues = {
  status_types: [ServiceRequestStatus.PENDING],
  created_at_from: null,
  created_at_to: null,
  assigned_to_me: false,
};
