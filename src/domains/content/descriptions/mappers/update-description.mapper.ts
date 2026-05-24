import type { UpdateCoinDescriptionRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateDescriptionInput {
  id: string;
  shortIntro?: string | null;
  longDescriptionHtml?: string | null;
  isPublished?: boolean | null;
}

export const mapUpdateDescriptionInput = (
  input: MappedUpdateDescriptionInput
): UpdateCoinDescriptionRestInputDTOV1 & { id: string } => ({
  id: input.id,
  short_intro: input.shortIntro ?? undefined,
  long_description_html: input.longDescriptionHtml ?? undefined,
  is_published: input.isPublished ?? undefined,
});
