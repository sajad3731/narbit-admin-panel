import type {
  CurrencyType,
  CurrencyMeta,
  MarketProvisionOutputDTOV1,
  CreateMarketProvisionRestInputDTOV1,
  NarbitDomainLibModelsTypesPriceTypesStrategyType,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateProvisionInput {
  priceProviderId: string;
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  priority: number;
  strategy: NarbitDomainLibModelsTypesPriceTypesStrategyType;
  isActive: boolean;
  coefficient?: number | string | null;
}

export const mapCreateProvisionInput = (
  input: MappedCreateProvisionInput
): CreateMarketProvisionRestInputDTOV1 => ({
  price_provider_uuid: input.priceProviderId,
  base_currency_type: input.baseCurrency,
  quote_currency_type: input.quoteCurrency,
  priority: input.priority,
  strategy_type: input.strategy,
  status_type: input.isActive ? 'ACTIVE' : 'INACTIVE',
  coefficient: input.coefficient,
});

// ================================================================= //

export interface MappedCreateProvision {
  id: string;
  priceProviderId: string;
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  priority: number;
  strategy: NarbitDomainLibModelsTypesPriceTypesStrategyType;
  isActive: boolean;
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

export const mapCreateProvision = (
  provision: MarketProvisionOutputDTOV1
): MappedCreateProvision => ({
  id: provision.market_provision_uuid,
  priceProviderId: provision.price_provider_uuid,
  baseCurrency: provision.base_currency_type as CurrencyType,
  quoteCurrency: provision.quote_currency_type as CurrencyType,
  priority: provision.priority,
  strategy: provision.strategy_type,
  isActive: provision.status_type === 'ACTIVE',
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
