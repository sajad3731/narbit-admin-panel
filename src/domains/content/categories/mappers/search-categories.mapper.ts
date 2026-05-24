import type {
  CoinCategoryOutputDTOV1,
  ListCoinCategoriesApiV1AdminContentCategoriesGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedSearchCategoriesInput {
  page?: number;
  rowsPerPage?: number;
  search?: string | null;
  isPublished?: boolean | null;
  isFeatured?: boolean | null;
  includeDeleted?: boolean;
}

export const mapSearchCategoriesInput = (
  input: MappedSearchCategoriesInput
): ListCoinCategoriesApiV1AdminContentCategoriesGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  q: input.search ?? undefined,
  is_published: input.isPublished ?? undefined,
  is_featured: input.isFeatured ?? undefined,
  include_deleted: input.includeDeleted,
});

// ----------------------------------------------------------------------------- //

export interface MappedCoinCategory {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string | null;
  shortDescription: string | null;
  longDescriptionHtml: string | null;
  coverFileId: string | null;
  iconFileId: string | null;
  displayOrder: number;
  isPublished: boolean;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapCoinCategory = (cat: CoinCategoryOutputDTOV1): MappedCoinCategory => ({
  id: cat.coin_category_uuid,
  slug: cat.slug,
  nameFa: cat.name_fa,
  nameEn: cat.name_en,
  shortDescription: cat.short_description,
  longDescriptionHtml: cat.long_description_html,
  coverFileId: cat.cover_file_uuid,
  iconFileId: cat.icon_file_uuid,
  displayOrder: cat.display_order,
  isPublished: cat.is_published,
  isFeatured: cat.is_featured,
  seoTitle: cat.seo_title,
  seoDescription: cat.seo_description,
  isDeleted: cat.is_deleted,
  createdAt: cat.created_at,
  updatedAt: cat.updated_at,
  createdByAdmin: cat.created_by_admin,
  updatedByAdmin: cat.updated_by_admin,
});
