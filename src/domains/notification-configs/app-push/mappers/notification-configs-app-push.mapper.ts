import type {
  EmailConfigOutputDTOV1,
  SrcModelsTypesEnumsActivationStatusType,
} from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsAppPush {
  id: string;
  message: string;
  status: SrcModelsTypesEnumsActivationStatusType;
  isArchived: boolean;
  originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapNotificationConfigsAppPush = (
  appPush: EmailConfigOutputDTOV1
): MappedNotificationConfigsAppPush => ({
  id: appPush.email_config_uuid,
  message: appPush.message,
  status: appPush.status_type,
  isArchived: appPush.is_archived,
  originId: appPush.origin_uuid,
  createdAt: appPush.created_at,
  updatedAt: appPush.updated_at,
  createdByAdmin: appPush.created_by_admin,
  updatedByAdmin: appPush.updated_by_admin,
});
