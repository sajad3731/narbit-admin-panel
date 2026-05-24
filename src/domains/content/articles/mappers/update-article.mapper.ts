import type { UpdateCoinArticleRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateArticleInput {
  id: string;
  title?: string | null;
  bodyHtml?: string | null;
  coverFileId?: string | null;
  readingTimeMinutes?: number | null;
  displayOrder?: number | null;
  isPublished?: boolean | null;
  currencyType?: string | null;
  coinCategoryId?: string | null;
}

export const mapUpdateArticleInput = (
  input: MappedUpdateArticleInput
): UpdateCoinArticleRestInputDTOV1 & { id: string } => ({
  id: input.id,
  title: input.title ?? undefined,
  body_html: input.bodyHtml ?? undefined,
  cover_file_uuid: input.coverFileId ?? null,
  reading_time_minutes: input.readingTimeMinutes ?? undefined,
  display_order: input.displayOrder ?? undefined,
  is_published: input.isPublished ?? undefined,
  currency_type: input.currencyType ?? null,
  coin_category_uuid: input.coinCategoryId ?? null,
});
