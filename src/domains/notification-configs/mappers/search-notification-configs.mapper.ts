import type {
  CategoryType,
  CommonSortColumnsType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
  NotificationConfigOutputDTOV1,
  NotificationType,
  NotificationSearchNotificationConfigsParams,
  SeverityType,
  SortOrderType,
  TemplateVariable,
} from '@/api/generated/api';

import { convertStatusToBoolean, sortOrderCorrection, tablePageCorrection } from '@/utils/table';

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
): NotificationSearchNotificationConfigsParams => ({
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
  shouldPersist: boolean;
  isSmsActive: boolean;
  isEmailActive: boolean;
  isAppPushActive: boolean;
  isWebPushActive: boolean;
  isMattermostActive: boolean;
  isTelegramActive: boolean;
  category: CategoryType;
  variables?: TemplateVariable[];
  /** Which Mattermost channel / Telegram chat an OPS alert routes to; null on every other type. */
  severity: SeverityType | null;
}

export const mapSearchNotificationConfigs = (
  config: NotificationConfigOutputDTOV1
): MappedSearchNotificationConfigs => ({
  id: config.notification_config_uuid,
  status: convertStatusToBoolean(config.status_type),
  type: config.notification_type,
  title: config.notification_type_meta.title,
  shouldPersist: config.should_persist,
  isSmsActive: config.sms_config?.status_type === 'ACTIVE',
  isEmailActive: config.email_config?.status_type === 'ACTIVE',
  isAppPushActive: config.app_push_config?.status_type === 'ACTIVE',
  isWebPushActive: config.web_push_config?.status_type === 'ACTIVE',
  isMattermostActive: config.mattermost_config?.status_type === 'ACTIVE',
  isTelegramActive: config.telegram_config?.status_type === 'ACTIVE',
  category: config.notification_type_meta.category_type,
  variables: config.notification_type_meta.variables,
  severity: config.notification_type_meta.severity ?? null,
});
