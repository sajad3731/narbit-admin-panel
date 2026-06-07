import type { CreateAppPushConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table';

export interface MappedCreateNotificationConfigsAppPushInput {
  message: string;
  status: boolean;
  title?: string | null;
  imageUrl?: string | null;
  clickAction?: string | null;
  androidChannelId?: string | null;
  sound?: string | null;
  priority?: string;
}

export const mapCreateNotificationConfigsAppPushInput = (
  input: MappedCreateNotificationConfigsAppPushInput
): CreateAppPushConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
  title: input.title,
  image_url: input.imageUrl,
  click_action: input.clickAction,
  android_channel_id: input.androidChannelId,
  sound: input.sound,
  priority: input.priority,
});
