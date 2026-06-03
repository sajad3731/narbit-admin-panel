import type {
  UserEventOutputDTOV1,
  SearchUserEventsApiV1AdminUsersUserUuidEventsGetParams,
  EventType,
  EventReasonType,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table';

export interface MappedSearchUserEventsInput {
  page?: number;
  rowsPerPage?: number;
  eventType?: EventType | null;
  eventReason?: EventReasonType | null;
  dateFrom?: string | null | undefined;
  dateTo?: string | null | undefined;
}

export const mapSearchUserEventsInput = (
  input: MappedSearchUserEventsInput
): SearchUserEventsApiV1AdminUsersUserUuidEventsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  event_type: input.eventType,
  event_reason_type: input.eventReason,
  date_from: input.dateFrom,
  date_to: input.dateTo,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchUserEvents {
  id: string;
  event: string;
  type: string;
  title: string;
  reason: string | null;
  assessResult: string | null;
  createdByAdmin: string | null;
  description: string | null;
  createdAt: string;
}

export const mapSearchUserEvents = (event: UserEventOutputDTOV1): MappedSearchUserEvents => ({
  id: event.event_uuid,
  event: event.event_type,
  title: event.title,
  type: event.event_type,
  reason: event.event_reason_type,
  assessResult: event.assess_result_type,
  createdByAdmin: event.created_by_admin,
  description: event.description,
  createdAt: event.created_at,
});
