import type { EmailConfigOutputDTOV1 } from '@/api/generated/api';

import { convertStatusToBoolean } from '@/utils/table';

import { type EmailTemplateFieldsDTOV1, type EmailTemplateVariant } from '../email-template';

// ----------------------------------------------------------------------------- //

/**
 * What the endpoint returns today, plus the five template columns of spec §5.4.
 * They are optional because the generator has not seen them yet — until the
 * backend lands them the response simply carries no such keys and the form falls
 * back to its defaults.
 */
type EmailConfigOutput = EmailConfigOutputDTOV1 & Partial<EmailTemplateFieldsDTOV1>;

export interface MappedNotificationConfigsEmail {
  id: string;
  message: string;
  status: boolean;
  subject?: string | null;
  isHtml?: boolean;
  title?: string | null;
  subtitle?: string | null;
  code?: string | null;
  variant?: EmailTemplateVariant | null;
  hero_url?: string | null;
  // isArchived: boolean;
  // originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapNotificationConfigsEmail = (
  email: EmailConfigOutput
): MappedNotificationConfigsEmail => ({
  id: email.email_config_uuid,
  message: email.message,
  status: convertStatusToBoolean(email.status_type),
  subject: email.subject,
  isHtml: email.is_html,
  title: email.title,
  subtitle: email.subtitle,
  code: email.code,
  variant: email.variant,
  hero_url: email.hero_url,
  // isArchived: email.is_archived,
  // originId: email.origin_uuid,
  createdAt: email.created_at,
  updatedAt: email.updated_at,
  createdByAdmin: email.created_by_admin,
  updatedByAdmin: email.updated_by_admin,
});
