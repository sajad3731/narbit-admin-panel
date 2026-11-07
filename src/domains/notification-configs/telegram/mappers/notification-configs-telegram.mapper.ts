import type { TelegramConfigOutputDTOV1 } from '@/api/generated/api';

import { convertStatusToBoolean } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export type MappedNotificationConfigsTelegram = ReturnType<typeof mapNotificationConfigsTelegram>;

/**
 * Unlike Mattermost there is no secret to mask — the bot token is runtime config
 * on the backend — so every field comes back as stored.
 */
export const mapNotificationConfigsTelegram = ({
  telegram_config_uuid,
  status_type,
  ...config
}: TelegramConfigOutputDTOV1) => ({
  ...config,
  id: telegram_config_uuid,
  status: convertStatusToBoolean(status_type),
});
