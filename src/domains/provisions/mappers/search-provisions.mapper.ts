import type {
  CurrencyType,
  CurrencyMeta,
  StrategyType,
  ProvisionStatusType,
  MarketProvisionOutputDTOV1,
  SearchMarketProvisionsApiV1AdminPriceProvisionsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';
import { normalizeAndTrimDecimal } from 'src/utils/format-number';

// ----------------------------------------------------------------------------- //

export interface MappedSearchProvisionsInput {
  page?: number;
  rowsPerPage?: number;
  baseCurrency?: CurrencyType | null;
  quoteCurrency?: CurrencyType | null;
  priceProviderId?: string | null;
  strategy?: StrategyType;
  isActive?: boolean;
  isArchived?: boolean;
}

export const mapSearchProvisionsInput = (
  input: MappedSearchProvisionsInput
): SearchMarketProvisionsApiV1AdminPriceProvisionsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  base_currency_type: input.baseCurrency,
  quote_currency_type: input.quoteCurrency,
  price_provider_uuid: input.priceProviderId,
  strategy_type: input.strategy,
  status_type:
    typeof input.isActive === 'boolean' ? (input.isActive ? 'ACTIVE' : 'INACTIVE') : undefined,
  include_archived: input.isArchived,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchProvisions {
  id: string;
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  priceProviderId: string;
  priority: number;
  strategy: StrategyType;
  status: ProvisionStatusType;
  coefficient: string | null;
  isArchived: boolean;
  originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
  readonly baseCurrencyData: CurrencyMeta | null;
  readonly quoteCurrencyData: CurrencyMeta | null;
}

export const mapSearchProvisions = (
  provision: MarketProvisionOutputDTOV1
): MappedSearchProvisions => ({
  id: provision.market_provision_uuid,
  baseCurrency: provision.base_currency_type as CurrencyType,
  quoteCurrency: provision.quote_currency_type as CurrencyType,
  priceProviderId: provision.price_provider_uuid,
  priority: provision.priority,
  strategy: provision.strategy_type,
  status: provision.status_type,
  coefficient: normalizeAndTrimDecimal(provision.coefficient),
  isArchived: provision.is_archived,
  originId: provision.origin_uuid,
  createdAt: provision.created_at,
  updatedAt: provision.updated_at,
  createdByAdmin: provision.created_by_admin,
  updatedByAdmin: provision.updated_by_admin,
  baseCurrencyData: provision.base_currency_meta,
  quoteCurrencyData: provision.quote_currency_meta,
});
