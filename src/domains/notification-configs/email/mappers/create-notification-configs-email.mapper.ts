import type { CreateEmailConfigRestInputDTOV1 } from '@/api/generated/api';

import { convertBooleanToStatus } from '@/utils/table';

import { type EmailTemplateFieldsDTOV1, type EmailTemplateVariant } from '../email-template';

export interface MappedCreateNotificationConfigsEmailInput {
  message: string;
  status: boolean;
  subject?: string | null;
  isHtml?: boolean;
  // Template fields — spec §3.2. Carried under the API's own names so the
  // payload needs no further translation once the columns land.
  title?: string | null;
  subtitle?: string | null;
  code?: string | null;
  variant?: EmailTemplateVariant | null;
  hero_url?: string | null;
}

export const mapCreateNotificationConfigsEmailInput = (
  input: MappedCreateNotificationConfigsEmailInput
): CreateEmailConfigRestInputDTOV1 & EmailTemplateFieldsDTOV1 => ({
  // The body is the one field that may be legitimately empty — OTP has no body
  // at all (§3.2) — while the DTO requires the key to be present. The modal runs
  // values through `cleanEmptyParams`, which drops `''`, so it is restored here.
  message: input.message ?? '',
  status_type: convertBooleanToStatus(input.status),
  subject: input.subject,
  is_html: input.isHtml,
  title: input.title,
  subtitle: input.subtitle,
  code: input.code,
  variant: input.variant,
  hero_url: input.hero_url,
});
