import type { UpdateCoinCategoryRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateCategoryInput {
  id: string;
  slug?: string | null;
  nameFa?: string | null;
  nameEn?: string | null;
  shortDescription?: string | null;
  longDescriptionHtml?: string | null;
  coverFileId?: string | null;
  iconFileId?: string | null;
  displayOrder?: number | null;
  isPublished?: boolean | null;
  isFeatured?: boolean | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export const mapUpdateCategoryInput = (
  input: MappedUpdateCategoryInput
): UpdateCoinCategoryRestInputDTOV1 & { id: string } => ({
  id: input.id,
  slug: input.slug ?? undefined,
  name_fa: input.nameFa ?? undefined,
  name_en: input.nameEn ?? undefined,
  short_description: input.shortDescription ?? undefined,
  long_description_html: input.longDescriptionHtml ?? undefined,
  cover_file_uuid: input.coverFileId ?? undefined,
  icon_file_uuid: input.iconFileId ?? undefined,
  display_order: input.displayOrder ?? undefined,
  is_published: input.isPublished ?? undefined,
  is_featured: input.isFeatured ?? undefined,
  seo_title: input.seoTitle ?? undefined,
  seo_description: input.seoDescription ?? undefined,
});
