import type { UpdateWebPushConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table';

export interface MappedUpdateNotificationConfigsWebPushInput {
  id: string;
  message: string;
  status: boolean;
  title?: string | null;
  iconUrl?: string | null;
  badgeUrl?: string | null;
  clickUrl?: string | null;
  tag?: string | null;
}

export const mapUpdateNotificationConfigsWebPushInput = (
  input: MappedUpdateNotificationConfigsWebPushInput
): UpdateWebPushConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
  title: input.title,
  icon_url: input.iconUrl,
  badge_url: input.badgeUrl,
  click_url: input.clickUrl,
  tag: input.tag,
});
