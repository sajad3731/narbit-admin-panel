import type { EmailConfigOutputDTOV1, EmailVariantType } from '@/api/generated/api';

import { convertStatusToBoolean } from '@/utils/table';

// ----------------------------------------------------------------------------- //

export interface MappedNotificationConfigsEmail {
  id: string;
  message: string;
  status: boolean;
  subject?: string | null;
  isHtml?: boolean;
  // The hero block of the email shell, kept under the API's own names:
  // `subject` is the envelope subject line, `title` / `subtitle` the heading
  // pair rendered over the illustration, `code` the OTP pill, and `hero_url`
  // the illustration's short path (docs/email-notification-templates.md §3.2).
  // `variant` records which badge that illustration carries and changes nothing
  // in the rendered output — round-trip it as it arrived (§5.4.1).
  title?: string | null;
  subtitle?: string | null;
  code?: string | null;
  hero_url?: string | null;
  variant?: EmailVariantType | null;
  // isArchived: boolean;
  // originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapNotificationConfigsEmail = (
  email: EmailConfigOutputDTOV1
): MappedNotificationConfigsEmail => ({
  id: email.email_config_uuid,
  message: email.message,
  status: convertStatusToBoolean(email.status_type),
  subject: email.subject,
  isHtml: email.is_html,
  title: email.title,
  subtitle: email.subtitle,
  code: email.code,
  hero_url: email.hero_url,
  variant: email.variant,
  // isArchived: email.is_archived,
  // originId: email.origin_uuid,
  createdAt: email.created_at,
  updatedAt: email.updated_at,
  createdByAdmin: email.created_by_admin,
  updatedByAdmin: email.updated_by_admin,
});
