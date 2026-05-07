import type {
  WebPushConfigOutputDTOV1,
  SrcModelsTypesEnumsActivationStatusType,
} from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsWebPush {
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

export const mapNotificationConfigsWebPush = (
  email: WebPushConfigOutputDTOV1
): MappedNotificationConfigsWebPush => ({
  id: email.web_push_config_uuid,
  message: email.message,
  status: email.status_type,
  isArchived: email.is_archived,
  originId: email.origin_uuid,
  createdAt: email.created_at,
  updatedAt: email.updated_at,
  createdByAdmin: email.created_by_admin,
  updatedByAdmin: email.updated_by_admin,
});
