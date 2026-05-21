import type {
  CurrencyType,
  CurrencyMeta,
  ProvisionStatusType,
  MarketProvisionOutputDTOV1,
  UpdateMarketProvisionRestInputDTOV1,
  NarbitDomainLibModelsTypesPriceTypesStrategyType,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateProvisionInput {
  id: string;
  priceProviderId: string;
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  priority: number;
  strategy: NarbitDomainLibModelsTypesPriceTypesStrategyType;
  status: ProvisionStatusType;
  coefficient?: number | string | null;
}

export const mapUpdateProvisionInput = (
  input: MappedUpdateProvisionInput
): UpdateMarketProvisionRestInputDTOV1 & { id: string } => ({
  id: input.id,
  price_provider_uuid: input.priceProviderId,
  base_currency_type: input.baseCurrency,
  quote_currency_type: input.quoteCurrency,
  priority: input.priority,
  strategy_type: input.strategy,
  status_type: input.status,
  coefficient: input.coefficient,
});

// ================================================================= //

export interface MappedUpdateProvision {
  id: string;
  priceProviderId: string;
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  priority: number;
  strategy: NarbitDomainLibModelsTypesPriceTypesStrategyType;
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

export const mapUpdateProvision = (
  provision: MarketProvisionOutputDTOV1
): MappedUpdateProvision => ({
  id: provision.market_provision_uuid,
  priceProviderId: provision.price_provider_uuid,
  baseCurrency: provision.base_currency_type as CurrencyType,
  quoteCurrency: provision.quote_currency_type as CurrencyType,
  priority: provision.priority,
  strategy: provision.strategy_type,
  status: provision.status_type,
  coefficient: provision.coefficient,
  isArchived: provision.is_archived,
  originId: provision.origin_uuid,
  createdAt: provision.created_at,
  updatedAt: provision.updated_at,
  createdByAdmin: provision.created_by_admin,
  updatedByAdmin: provision.updated_by_admin,
  baseCurrencyData: provision.base_currency_meta,
  quoteCurrencyData: provision.quote_currency_meta,
});
