import type { UpdateEmailConfigRestInputDTOV1 } from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table-utils';

export interface MappedUpdateNotificationConfigsEmailInput {
  id: string;
  message: string;
  status: boolean;
}

export const mapUpdateNotificationConfigsEmailInput = (
  input: MappedUpdateNotificationConfigsEmailInput
): UpdateEmailConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
});
