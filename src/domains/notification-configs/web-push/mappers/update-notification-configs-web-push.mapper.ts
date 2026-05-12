import type { UpdateWebPushConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table-utils';

export interface MappedUpdateNotificationConfigsWebPushInput {
  id: string;
  message: string;
  status: boolean;
}

export const mapUpdateNotificationConfigsWebPushInput = (
  input: MappedUpdateNotificationConfigsWebPushInput
): UpdateWebPushConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
});
