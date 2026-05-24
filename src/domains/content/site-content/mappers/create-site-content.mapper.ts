import type { CreateSiteContentRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateSiteContentInput {
  contentKey: string;
  bodyHtml: string;
  isPublished?: boolean;
}

export const mapCreateSiteContentInput = (
  input: MappedCreateSiteContentInput
): CreateSiteContentRestInputDTOV1 => ({
  content_key: input.contentKey,
  body_html: input.bodyHtml,
  is_published: input.isPublished ?? false,
});
