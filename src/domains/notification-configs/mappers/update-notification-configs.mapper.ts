import type {
  ActivationStatusTypeInput,
  UpdateNotificationConfigRestInputDTOV1,
} from 'src/api/generated/api';

export interface MappedUpdateNotificationConfigsInput {
  id: string;
  status: ActivationStatusTypeInput;
  smsId?: string | null;
  emailId?: string | null;
  webPushId?: string | null;
  appPushId?: string | null;
  shouldPersist?: boolean;
}

export const mapUpdateNotificationConfigsInput = (
  input: MappedUpdateNotificationConfigsInput
): UpdateNotificationConfigRestInputDTOV1 & { notificationConfigUuid: string } => ({
  notificationConfigUuid: input.id,
  status_type: input.status,
  sms_config_uuid: input.smsId,
  email_config_uuid: input.emailId,
  web_push_config_uuid: input.webPushId,
  app_push_config_uuid: input.appPushId,
  should_persist: input.shouldPersist,
});
