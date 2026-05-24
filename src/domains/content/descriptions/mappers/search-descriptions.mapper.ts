import type {
  CoinDescriptionOutputDTOV1,
  ListCoinDescriptionsApiV1AdminContentDescriptionsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedSearchDescriptionsInput {
  page?: number;
  rowsPerPage?: number;
  search?: string | null;
  currencyType?: string | null;
  isPublished?: boolean | null;
  includeDeleted?: boolean;
}

export const mapSearchDescriptionsInput = (
  input: MappedSearchDescriptionsInput
): ListCoinDescriptionsApiV1AdminContentDescriptionsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  q: input.search ?? undefined,
  currency_type: input.currencyType ?? undefined,
  is_published: input.isPublished ?? undefined,
  include_deleted: input.includeDeleted,
});

// ----------------------------------------------------------------------------- //

export interface MappedCoinDescription {
  id: string;
  currencyType: string;
  shortIntro: string | null;
  longDescriptionHtml: string;
  isPublished: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapCoinDescription = (d: CoinDescriptionOutputDTOV1): MappedCoinDescription => ({
  id: d.coin_description_uuid,
  currencyType: d.currency_type,
  shortIntro: d.short_intro,
  longDescriptionHtml: d.long_description_html,
  isPublished: d.is_published,
  isDeleted: d.is_deleted,
  createdAt: d.created_at,
  updatedAt: d.updated_at,
  createdByAdmin: d.created_by_admin,
  updatedByAdmin: d.updated_by_admin,
});
