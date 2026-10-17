import type { EmailVariantType, UpdateEmailConfigRestInputDTOV1 } from '@/api/generated/api';

import { isEditorContentEmpty } from '@/components/editor';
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
  // An empty HTML-mode editor serializes to `<p></p>` — markup, not content. Sent
  // as-is it reached Gmail as the literal text "<p></p>" in a body row, so an
  // empty body goes out as the empty string the DTO still requires.
  message: isEditorContentEmpty(input.message) ? '' : input.message,
  status_type: convertBooleanToStatus(input.status),
  // The modal strips empty strings before the mutation (`cleanEmptyParams`), so
  // a field the admin cleared arrives here as `undefined` and would be dropped
  // from the JSON entirely. `null` says "clear it" under either PUT reading —
  // full replace or partial update — so a cleared hero or subtitle never
  // survives on the server.
  subject: input.subject ?? null,
  is_html: input.isHtml,
  title: input.title ?? null,
  subtitle: input.subtitle ?? null,
  code: input.code ?? null,
  hero_url: input.hero_url ?? null,
  variant: input.variant ?? null,
});
