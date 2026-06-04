import type { CreateCoinArticleRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateArticleInput {
  title: string;
  bodyHtml: string;
  coverFileId?: string | null;
  readingTimeMinutes?: number;
  displayOrder?: number;
  isPublished?: boolean;
  currencyType?: string | null;
  coinCategoryId?: string | null;
}

export const mapCreateArticleInput = (
  input: MappedCreateArticleInput
): CreateCoinArticleRestInputDTOV1 => ({
  title: input.title,
  body_html: input.bodyHtml,
  cover_file_uuid: input.coverFileId ?? null,
  reading_time_minutes: input.readingTimeMinutes ?? 1,
  display_order: input.displayOrder ?? 0,
  is_published: input.isPublished ?? false,
  currency_type: input.currencyType ?? null,
  coin_category_uuid: input.coinCategoryId ?? null,
});
