import type { UpdateAppPushConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table-utils';

export interface MappedUpdateNotificationConfigsAppPushInput {
  id: string;
  message: string;
  status: boolean;
}

export const mapUpdateNotificationConfigsAppPushInput = (
  input: MappedUpdateNotificationConfigsAppPushInput
): UpdateAppPushConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
});
