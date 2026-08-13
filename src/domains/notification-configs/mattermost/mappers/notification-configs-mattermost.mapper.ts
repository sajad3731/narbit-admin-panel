import type { MattermostConfigOutputDTOV1 } from '@/api/generated/api';

import { convertStatusToBoolean } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export type MappedNotificationConfigsMattermost = ReturnType<
  typeof mapNotificationConfigsMattermost
>;

/**
 * The webhook url never comes back — the API only ever sends `has_webhook_url`
 * and the last characters of it in `webhook_url_masked`, so both are carried
 * through untouched and the form treats an empty input as "keep what is set".
 */
export const mapNotificationConfigsMattermost = ({
  mattermost_config_uuid,
  status_type,
  ...config
}: MattermostConfigOutputDTOV1) => ({
  ...config,
  id: mattermost_config_uuid,
  status: convertStatusToBoolean(status_type),
});
