import type {
  CategoryType,
  NotificationType,
  NotificationStatusType,
  NotificationOutputDTOV1,
  SearchNotificationsApiV1AdminNotificationsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

export interface MappedSearchNotificationsInput {
  page?: number;
  rowsPerPage?: number;
  userId?: string | null;
  type?: string | null;
  status?: string | null;
  category?: string | null;
  isRead?: boolean | null;
}

export const mapSearchNotificationsInput = (
  input: MappedSearchNotificationsInput
): SearchNotificationsApiV1AdminNotificationsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  user_uuid: input.userId,
  notification_type: input.type,
  status_type: input.status,
  category_type: input.category,
  is_read: input.isRead,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchNotifications {
  id: string;
  title: string;
  message: string | null;
  receptor: string | null;
  configId: string;
  userId: string | null;
  type: NotificationType;
  category: CategoryType;
  status: NotificationStatusType;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export const mapSearchNotifications = (
  notification: NotificationOutputDTOV1
): MappedSearchNotifications => ({
  id: notification.notification_uuid,
  title: notification.title,
  message: notification.message,
  receptor: notification.receptor,
  configId: notification.notification_config_uuid,
  userId: notification.user_uuid,
  type: notification.notification_type,
  category: notification.category_type,
  status: notification.status_type,
  isRead: notification.is_read,
  createdAt: notification.created_at,
  updatedAt: notification.updated_at,
});
