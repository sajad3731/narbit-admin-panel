import type { CreateEmailConfigRestInputDTOV1, EmailVariantType } from '@/api/generated/api';

import { convertBooleanToStatus } from '@/utils/table';

export interface MappedCreateNotificationConfigsEmailInput {
  message: string;
  status: boolean;
  subject?: string | null;
  isHtml?: boolean;
  // The hero block — see the read mapper for what each one renders as.
  title?: string | null;
  subtitle?: string | null;
  code?: string | null;
  hero_url?: string | null;
  variant?: EmailVariantType | null;
}

export const mapCreateNotificationConfigsEmailInput = (
  input: MappedCreateNotificationConfigsEmailInput
): CreateEmailConfigRestInputDTOV1 => ({
  message: input.message,
  status_type: convertBooleanToStatus(input.status),
  subject: input.subject,
  is_html: input.isHtml,
  title: input.title,
  subtitle: input.subtitle,
  code: input.code,
  hero_url: input.hero_url,
  variant: input.variant,
});
