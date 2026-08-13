import type { UpdateMattermostConfigRestInputDTOV1 } from '@/api/generated/api';

import { convertBooleanToStatus } from '@/utils/table';

export interface MappedUpdateNotificationConfigsMattermostInput extends Omit<
  UpdateMattermostConfigRestInputDTOV1,
  'status_type'
> {
  id: string;
  /** The tab's activation switch; the API speaks ACTIVE / INACTIVE. */
  status: boolean;
}

export const mapUpdateNotificationConfigsMattermostInput = ({
  id,
  status,
  ...input
}: MappedUpdateNotificationConfigsMattermostInput): UpdateMattermostConfigRestInputDTOV1 & {
  id: string;
} => ({
  ...input,
  id,
  status_type: convertBooleanToStatus(status),
});
