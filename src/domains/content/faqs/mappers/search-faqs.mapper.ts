import type {
  CoinFaqOutputDTOV1,
  ListCoinFaqsApiV1AdminContentFaqsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export type FaqScopeType = 'global' | 'coin' | 'category';

export interface MappedSearchFaqsInput {
  page?: number;
  rowsPerPage?: number;
  search?: string | null;
  scope?: FaqScopeType | null;
  currencyType?: string | null;
  coinCategoryId?: string | null;
  isPublished?: boolean | null;
  includeDeleted?: boolean;
}

export const mapSearchFaqsInput = (
  input: MappedSearchFaqsInput
): ListCoinFaqsApiV1AdminContentFaqsGetParams => ({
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

export interface MappedCoinFaq {
  id: string;
  question: string;
  answer: string;
  displayOrder: number;
  isPublished: boolean;
  currencyType: string | null;
  coinCategoryId: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapCoinFaq = (f: CoinFaqOutputDTOV1): MappedCoinFaq => ({
  id: f.coin_faq_uuid,
  question: f.question,
  answer: f.answer,
  displayOrder: f.display_order,
  isPublished: f.is_published,
  currencyType: f.currency_type,
  coinCategoryId: f.coin_category_uuid,
  isDeleted: f.is_deleted,
  createdAt: f.created_at,
  updatedAt: f.updated_at,
  createdByAdmin: f.created_by_admin,
  updatedByAdmin: f.updated_by_admin,
});
