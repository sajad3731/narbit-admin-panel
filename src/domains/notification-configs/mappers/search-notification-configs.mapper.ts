import type {
  CategoryType,
  CommonSortColumnsType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  NotificationConfigOutputDTOV1,
  NotificationType,
  SearchNotificationConfigsApiV1AdminNotificationConfigsGetParams,
  SMSType,
  SortOrderType,
} from 'src/api/generated/api';
import type { Config } from './notification-configs.mapper';

import { convertStatusToBoolean, sortOrderCorrection, tablePageCorrection } from 'src/utils/table';

const orderByMapper: Partial<Record<'createdAt' | 'updatedAt', CommonSortColumnsType>> = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

export interface MappedSearchNotificationConfigsInput {
  page?: number;
  rowsPerPage?: number;
  type?: NotificationType[] | null;
  status?: NarbitDomainLibModelsTypesAuthTypesActivationStatusType[] | null;
  orderBy?: 'createdAt' | 'updatedAt';
  order?: SortOrderType;
}

export const mapSearchNotificationConfigsInput = (
  input: MappedSearchNotificationConfigsInput
): SearchNotificationConfigsApiV1AdminNotificationConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  notification_type: input.type,
  status_type: input.status,
  sort_column: input.orderBy ? orderByMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchNotificationConfigs {
  id: string;
  status: boolean;
  type: NotificationType;
  title: string;
  smsId: string | null;
  emailId: string | null;
  webPushId: string | null;
  appPushId: string | null;
  shouldPersist: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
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
  category: CategoryType;
  emailConfig: Config | null;
  webPushConfig: Config | null;
  appPushConfig: Config | null;
}

export const mapSearchNotificationConfigs = (
  config: NotificationConfigOutputDTOV1
): MappedSearchNotificationConfigs => ({
  id: config.notification_config_uuid,
  status: convertStatusToBoolean(config.status_type),
  type: config.notification_type,
  title: config.notification_type_meta.title,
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
  webPushId: config.web_push_config_uuid,
  appPushId: config.app_push_config_uuid,
  shouldPersist: config.should_persist,
  createdAt: config.created_at,
  updatedAt: config.updated_at,
  createdByAdmin: config.created_by_admin,
  updatedByAdmin: config.updated_by_admin,
  category: config.notification_type_meta.category_type,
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
});
