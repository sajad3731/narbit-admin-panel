import type {
  CategoryType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  NotificationConfigOutputDTOV1,
  NotificationType,
  SMSType,
  TemplateVariable,
} from 'src/api/generated/api';

import { convertStatusToBoolean } from 'src/utils/table';

export interface Config {
  id: string;
  message: string;
  status: NarbitDomainLibModelsTypesAuthTypesActivationStatusType;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export interface MappedTemplateVariable {
  name: string;
  description: string;
}

export interface MappedNotificationConfigs {
  id: string;
  status: boolean;
  type: NotificationType;
  title: string;
  message: string | null;
  navigation_link: string | null;
  image_url: string | null;
  variables: MappedTemplateVariable[];
  smsId: string | null;
  smsConfig?: {
    id: string;
    type: SMSType;
    status: NarbitDomainLibModelsTypesAuthTypesActivationStatusType;
    templateName: string | null;
    message: string | null;
    createdAt: string;
    updatedAt: string;
    createdByAdmin: string | null;
    updatedByAdmin: string | null;
  } | null;
  emailId: string | null;
  emailConfig: Config | null;
  webPushId: string | null;
  webPushConfig: Config | null;
  appPushId: string | null;
  appPushConfig: Config | null;
  shouldPersist: boolean;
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
  title: config.notification_type_meta.title,
  message: config.message ?? null,
  navigation_link: config.navigation_link ?? null,
  image_url: config.image_url ?? null,
  variables: (config.notification_type_meta.variables ?? []).map((variable: TemplateVariable) => ({
    name: variable.name,
    description: variable.description,
  })),
  smsId: config.sms_config_uuid,
  smsConfig: config.sms_config
    ? {
        id: config.sms_config.sms_config_uuid,
        type: config.sms_config.sms_type,
        status: config.sms_config.status_type,
        templateName: config.sms_config.template_name,
        message: config.sms_config.message,
        createdAt: config.sms_config.created_at,
        updatedAt: config.sms_config.updated_at,
        createdByAdmin: config.sms_config.created_by_admin,
        updatedByAdmin: config.sms_config.updated_by_admin,
      }
    : null,
  emailId: config.email_config_uuid,
  emailConfig: config.email_config
    ? {
        id: config.email_config.email_config_uuid,
        status: config.email_config.status_type,
        message: config.email_config.message,
        createdAt: config.email_config.created_at,
        updatedAt: config.email_config.updated_at,
        createdByAdmin: config.email_config.created_by_admin,
        updatedByAdmin: config.email_config.updated_by_admin,
      }
    : null,
  webPushId: config.web_push_config_uuid,
  webPushConfig: config.web_push_config
    ? {
        id: config.web_push_config.web_push_config_uuid,
        status: config.web_push_config.status_type,
        message: config.web_push_config.message,
        createdAt: config.web_push_config.created_at,
        updatedAt: config.web_push_config.updated_at,
        createdByAdmin: config.web_push_config.created_by_admin,
        updatedByAdmin: config.web_push_config.updated_by_admin,
      }
    : null,
  appPushId: config.app_push_config_uuid,
  appPushConfig: config.app_push_config
    ? {
        id: config.app_push_config.app_push_config_uuid,
        status: config.app_push_config.status_type,
        message: config.app_push_config.message,
        createdAt: config.app_push_config.created_at,
        updatedAt: config.app_push_config.updated_at,
        createdByAdmin: config.app_push_config.created_by_admin,
        updatedByAdmin: config.app_push_config.updated_by_admin,
      }
    : null,
  shouldPersist: config.should_persist,
  createdAt: config.created_at,
  updatedAt: config.updated_at,
  createdByAdmin: config.created_by_admin,
  updatedByAdmin: config.updated_by_admin,
  category: config.notification_type_meta.category_type,
});
