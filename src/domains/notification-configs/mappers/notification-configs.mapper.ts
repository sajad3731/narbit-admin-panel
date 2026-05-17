import type {
  SMSType,
  CategoryType,
  NotificationType,
  NotificationConfigOutputDTOV1,
} from 'src/api/generated/api';

import { convertStatusToBoolean } from 'src/utils/table-utils';

export interface MappedNotificationConfigs {
  id: string;
  status: boolean;
  type: NotificationType;
  smsId: string | null;
  smsConfig?: {
    id: string;
    type: SMSType;
    isActive: boolean;
    templateName: string | null;
    message: string | null;
    createdAt: string;
    updatedAt: string;
    createdByAdmin: string | null;
    updatedByAdmin: string | null;
  } | null;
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
  category: CategoryType;
}

export const mapNotificationConfigs = (
  config: NotificationConfigOutputDTOV1
): MappedNotificationConfigs => ({
  id: config.notification_config_uuid,
  status: convertStatusToBoolean(config.status_type),
  type: config.notification_type,
  smsId: config.sms_config_uuid,
  smsConfig: config.sms_config
    ? {
        id: config.sms_config.sms_config_uuid,
        type: config.sms_config.sms_type,
        isActive: convertStatusToBoolean(config.sms_config.status_type),
        templateName: config.sms_config.template_name,
        message: config.sms_config.message,
        createdAt: config.sms_config.created_at,
        updatedAt: config.sms_config.updated_at,
        createdByAdmin: config.sms_config.created_by_admin,
        updatedByAdmin: config.sms_config.updated_by_admin,
      }
    : null,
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
  category: config.notification_type_meta.category_type,
});
