import type { ProviderType, PriceProviderOutputDTOV1 } from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedListOfProviders {
  id: string;
  name: string;
  type: ProviderType;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapListOfProviders = (provider: PriceProviderOutputDTOV1): MappedListOfProviders => ({
  id: provider.price_provider_uuid,
  name: provider.name,
  type: provider.provider_type,
  createdAt: provider.created_at,
  updatedAt: provider.updated_at,
  createdByAdmin: provider.created_by_admin,
  updatedByAdmin: provider.updated_by_admin,
});
