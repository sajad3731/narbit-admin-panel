import type { CreateMattermostConfigRestInputDTOV1 } from '@/api/generated/api';

import { convertBooleanToStatus } from '@/utils/table';

export interface MappedCreateNotificationConfigsMattermostInput extends Omit<
  CreateMattermostConfigRestInputDTOV1,
  'status_type'
> {
  /** The tab's activation switch; the API speaks ACTIVE / INACTIVE. */
  status: boolean;
}

export const mapCreateNotificationConfigsMattermostInput = ({
  status,
  ...input
}: MappedCreateNotificationConfigsMattermostInput): CreateMattermostConfigRestInputDTOV1 => ({
  ...input,
  status_type: convertBooleanToStatus(status),
});
