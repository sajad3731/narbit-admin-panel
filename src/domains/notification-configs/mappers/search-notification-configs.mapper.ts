import type {
  NotificationType,
  NotificationConfigOutputDTOV1,
  SrcModelsTypesEnumsActivationStatusType,
  SearchNotificationConfigsApiV1AdminNotificationConfigsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

export interface MappedSearchNotificationConfigsInput {
  page?: number;
  rowsPerPage?: number;
  type?: string | null;
  // status?: string | null;
  // includeArchived?: boolean;
}

export const mapSearchNotificationConfigsInput = (
  input: MappedSearchNotificationConfigsInput
): SearchNotificationConfigsApiV1AdminNotificationConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  notification_type: input.type,
  // TODO: need to add should persist key due to filter based on it
  // status_type: input.status,
  // include_archived: input.includeArchived,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchNotificationConfigs {
  id: string;
  status: SrcModelsTypesEnumsActivationStatusType;
  type: NotificationType;
  smsId: string | null;
  emailId: string | null;
  webPushId: string | null;
  appPushId: string | null;
  shouldPersist: boolean;
  isArchived: boolean;
  originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapSearchNotificationConfigs = (
  config: NotificationConfigOutputDTOV1
): MappedSearchNotificationConfigs => ({
  id: config.notification_config_uuid,
  status: config.status_type,
  type: config.notification_type,
  smsId: config.sms_config_uuid,
  emailId: config.email_config_uuid,
  webPushId: config.web_push_config_uuid,
  appPushId: config.app_push_config_uuid,
  shouldPersist: config.should_persist,
  isArchived: config.is_archived,
  originId: config.origin_uuid,
  createdAt: config.created_at,
  updatedAt: config.updated_at,
  createdByAdmin: config.created_by_admin,
  updatedByAdmin: config.updated_by_admin,
});
