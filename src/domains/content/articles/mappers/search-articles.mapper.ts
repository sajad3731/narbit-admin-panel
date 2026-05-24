import type {
  CoinArticleOutputDTOV1,
  ListCoinArticlesApiV1AdminContentArticlesGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export type ArticleScopeType = 'global' | 'coin' | 'category';

export interface MappedSearchArticlesInput {
  page?: number;
  rowsPerPage?: number;
  search?: string | null;
  scope?: ArticleScopeType | null;
  currencyType?: string | null;
  coinCategoryId?: string | null;
  isPublished?: boolean | null;
  includeDeleted?: boolean;
}

export const mapSearchArticlesInput = (
  input: MappedSearchArticlesInput
): ListCoinArticlesApiV1AdminContentArticlesGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  q: input.search ?? undefined,
  scope_type: input.scope ?? undefined,
  currency_type: input.currencyType ?? undefined,
  coin_category_uuid: input.coinCategoryId ?? undefined,
  is_published: input.isPublished ?? undefined,
  include_deleted: input.includeDeleted,
});

// ----------------------------------------------------------------------------- //

export interface MappedCoinArticle {
  id: string;
  title: string;
  bodyHtml: string;
  coverFileId: string | null;
  readingTimeMinutes: number;
  displayOrder: number;
  viewCount: number;
  isPublished: boolean;
  currencyType: string | null;
  coinCategoryId: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapCoinArticle = (a: CoinArticleOutputDTOV1): MappedCoinArticle => ({
  id: a.coin_article_uuid,
  title: a.title,
  bodyHtml: a.body_html,
  coverFileId: a.cover_file_uuid,
  readingTimeMinutes: a.reading_time_minutes,
  displayOrder: a.display_order,
  viewCount: a.view_count,
  isPublished: a.is_published,
  currencyType: a.currency_type,
  coinCategoryId: a.coin_category_uuid,
  isDeleted: a.is_deleted,
  createdAt: a.created_at,
  updatedAt: a.updated_at,
  createdByAdmin: a.created_by_admin,
  updatedByAdmin: a.updated_by_admin,
});
