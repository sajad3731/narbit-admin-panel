import type { CreateTelegramConfigRestInputDTOV1 } from '@/api/generated/api';

import { convertBooleanToStatus } from '@/utils/table';

export interface MappedCreateNotificationConfigsTelegramInput extends Omit<
  CreateTelegramConfigRestInputDTOV1,
  'status_type' | 'message_thread_id'
> {
  /** The tab's activation switch; the API speaks ACTIVE / INACTIVE. */
  status: boolean;
  /** Typed as text in the form; the API takes the forum topic id as a number. */
  message_thread_id?: number | string | null;
}

export const mapCreateNotificationConfigsTelegramInput = ({
  status,
  message_thread_id,
  ...input
}: MappedCreateNotificationConfigsTelegramInput): CreateTelegramConfigRestInputDTOV1 => ({
  ...input,
  message_thread_id:
    message_thread_id == null || message_thread_id === '' ? null : Number(message_thread_id),
  status_type: convertBooleanToStatus(status),
});
