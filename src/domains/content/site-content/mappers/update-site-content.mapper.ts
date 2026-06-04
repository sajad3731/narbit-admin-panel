import type { UpdateSiteContentRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateSiteContentInput {
  id: string;
  bodyHtml?: string | null;
  isPublished?: boolean | null;
}

export const mapUpdateSiteContentInput = (
  input: MappedUpdateSiteContentInput
): UpdateSiteContentRestInputDTOV1 & { id: string } => ({
  id: input.id,
  body_html: input.bodyHtml ?? undefined,
  is_published: input.isPublished ?? undefined,
});
