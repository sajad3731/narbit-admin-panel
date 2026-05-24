import type { CreateCoinCategoryRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateCategoryInput {
  slug: string;
  nameFa: string;
  nameEn?: string | null;
  shortDescription?: string | null;
  longDescriptionHtml?: string | null;
  coverFileId?: string | null;
  iconFileId?: string | null;
  displayOrder?: number;
  isPublished?: boolean;
  isFeatured?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export const mapCreateCategoryInput = (
  input: MappedCreateCategoryInput
): CreateCoinCategoryRestInputDTOV1 => ({
  slug: input.slug,
  name_fa: input.nameFa,
  name_en: input.nameEn ?? null,
  short_description: input.shortDescription ?? null,
  long_description_html: input.longDescriptionHtml ?? null,
  cover_file_uuid: input.coverFileId ?? null,
  icon_file_uuid: input.iconFileId ?? null,
  display_order: input.displayOrder ?? 0,
  is_published: input.isPublished ?? false,
  is_featured: input.isFeatured ?? false,
  seo_title: input.seoTitle ?? null,
  seo_description: input.seoDescription ?? null,
});
