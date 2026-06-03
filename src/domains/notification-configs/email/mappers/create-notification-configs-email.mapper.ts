import type {
  CreateEmailConfigRestInputDTOV1,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType,
} from 'src/api/generated/api';

import { convertBooleanToStatus } from 'src/utils/table';

export interface MappedCreateNotificationConfigsEmailInput {
  message: NarbitDomainLibModelsTypesAuthTypesActivationStatusType;
  status: boolean;
  subject?: string | null;
  isHtml?: boolean;
}

export const mapCreateNotificationConfigsEmailInput = (
  input: MappedCreateNotificationConfigsEmailInput
): CreateEmailConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
  subject: input.subject,
  is_html: input.isHtml,
});
