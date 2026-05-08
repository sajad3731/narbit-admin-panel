import type {
  NotificationType,
  NotificationConfigOutputDTOV1,
  SrcModelsTypesEnumsActivationStatusType,
} from 'src/api/generated/api';

export interface MappedNotificationConfigs {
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

export const mapNotificationConfigs = (
  config: NotificationConfigOutputDTOV1
): MappedNotificationConfigs => ({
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
