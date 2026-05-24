import type { CreateCoinDescriptionRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateDescriptionInput {
  currencyType: string;
  shortIntro?: string | null;
  longDescriptionHtml: string;
  isPublished?: boolean;
}

export const mapCreateDescriptionInput = (
  input: MappedCreateDescriptionInput
): CreateCoinDescriptionRestInputDTOV1 => ({
  currency_type: input.currencyType,
  short_intro: input.shortIntro ?? null,
  long_description_html: input.longDescriptionHtml,
  is_published: input.isPublished ?? false,
});
