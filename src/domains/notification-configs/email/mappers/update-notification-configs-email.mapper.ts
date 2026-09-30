import type { EmailVariantType, UpdateEmailConfigRestInputDTOV1 } from '@/api/generated/api';

import { convertBooleanToStatus } from '@/utils/table';

export interface MappedUpdateNotificationConfigsEmailInput {
  id: string;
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

export const mapUpdateNotificationConfigsEmailInput = (
  input: MappedUpdateNotificationConfigsEmailInput
): UpdateEmailConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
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
