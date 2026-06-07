import type { UpdateAppPushConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table';

export interface MappedUpdateNotificationConfigsAppPushInput {
  id: string;
  message: string;
  status: boolean;
  title?: string | null;
  imageUrl?: string | null;
  clickAction?: string | null;
  androidChannelId?: string | null;
  sound?: string | null;
  priority?: string;
}

export const mapUpdateNotificationConfigsAppPushInput = (
  input: MappedUpdateNotificationConfigsAppPushInput
): UpdateAppPushConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
  title: input.title,
  image_url: input.imageUrl,
  click_action: input.clickAction,
  android_channel_id: input.androidChannelId,
  sound: input.sound,
  priority: input.priority,
});
