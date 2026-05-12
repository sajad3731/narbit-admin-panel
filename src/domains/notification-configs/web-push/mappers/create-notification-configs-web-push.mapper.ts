import type { CreateWebPushConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table-utils';

export interface MappedCreateNotificationConfigsWebPushInput {
  message: string;
  status: boolean;
}

export const mapCreateNotificationConfigsWebPushInput = (
  input: MappedCreateNotificationConfigsWebPushInput
): CreateWebPushConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
});
