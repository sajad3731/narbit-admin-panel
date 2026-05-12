import type { CreateEmailConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table-utils';

export interface MappedCreateNotificationConfigsEmailInput {
  message: string;
  status: boolean;
}

export const mapCreateNotificationConfigsEmailInput = (
  input: MappedCreateNotificationConfigsEmailInput
): CreateEmailConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
});
