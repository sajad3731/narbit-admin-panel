import type {
  CryptoSearchNetworkCurrencyConfigsParams,
  CurrencyType,
  NetworkCurrencyConfigOutputDTOV1,
  VirtualMachineType,
} from '@/api/generated/api';
import type { EnhancedCurrencyMeta } from '@/domains/currencies/mapper/currencies.mappers';

import { cleanEmptyParams } from '@/utils/params';
import { tablePageCorrection } from '@/utils/table';

import { hasContractAddress, toMeaningfulAmount } from '../network-currencies.rules';

// ----------------------------------------------------------------------------- //

export interface MappedSearchNetworkCurrencyConfigsInput extends Omit<
  CryptoSearchNetworkCurrencyConfigsParams,
  'page' | 'page_size'
> {
  page?: number;
  rowsPerPage?: number;
}

export const mapSearchNetworkCurrencyConfigsInput = ({
  page,
  rowsPerPage,
  ...input
}: MappedSearchNetworkCurrencyConfigsInput): CryptoSearchNetworkCurrencyConfigsParams =>
  // A filter nobody set is left out of the query string entirely.
  cleanEmptyParams({
    page: tablePageCorrection(page),
    page_size: rowsPerPage,
    ...input,
  });

// ----------------------------------------------------------------------------- //

export type MappedNetworkCurrencyConfig = ReturnType<typeof mapNetworkCurrencyConfig>;

export const mapNetworkCurrencyConfig = (config: NetworkCurrencyConfigOutputDTOV1) => ({
  ...config,
  id: config.network_currency_config_uuid,
  // Amounts keep their own keys — only the padding zeros the backend stores them
  // with are dropped, so whatever reads them reads the same value.
  gas_usage: toMeaningfulAmount(config.gas_usage),
  minimum_deposit_amount: toMeaningfulAmount(config.minimum_deposit_amount) ?? '',
  minimum_withdraw_amount: toMeaningfulAmount(config.minimum_withdraw_amount) ?? '',
  withdraw_fee: toMeaningfulAmount(config.withdraw_fee) ?? '',
  minimum_aggregation_amount: toMeaningfulAmount(config.minimum_aggregation_amount),
  gas_topup_amount: toMeaningfulAmount(config.gas_topup_amount),
  native_reserve_amount: toMeaningfulAmount(config.native_reserve_amount),
  hot_balance_ceiling: toMeaningfulAmount(config.hot_balance_ceiling),
  admin_approval_threshold_amount: toMeaningfulAmount(config.admin_approval_threshold_amount),
  /**
   * What the UI calls a "network" is the token standard the currency lives on
   * (ERC20 / BEP20 / TRC20); a NATIVE coin has no standard of its own, so it is
   * labelled with the chain it belongs to instead (BITCOIN, TRON, …).
   */
  networkLabel: hasContractAddress(config.network_currency_type)
    ? config.network_currency_type
    : config.virtual_machine_type,
});

// ----------------------------------------------------------------------------- //

export interface NetworkCurrencyGroup {
  /** Stable key for the grouped table row. */
  id: CurrencyType;
  currencyType: CurrencyType;
  /** Every config the currency has, one per network. */
  configs: MappedNetworkCurrencyConfig[];
  /** A currency counts as active while at least one of its networks is active. */
  isActive: boolean;
}

/**
 * The API returns one row per (currency, network) pair, but the table lists one
 * row per currency with its networks as chips — so the flat result is folded
 * into groups here, preserving the order the API returned them in.
 */
export const groupConfigsByCurrency = (
  configs: MappedNetworkCurrencyConfig[]
): NetworkCurrencyGroup[] => {
  const groups = new Map<CurrencyType, NetworkCurrencyGroup>();

  configs.forEach((config) => {
    const group = groups.get(config.currency_type);

    if (!group) {
      groups.set(config.currency_type, {
        id: config.currency_type,
        currencyType: config.currency_type,
        configs: [config],
        isActive: config.status_type === 'ACTIVE',
      });
      return;
    }

    group.configs.push(config);
    group.isActive = group.isActive || config.status_type === 'ACTIVE';
  });

  return [...groups.values()];
};

// ----------------------------------------------------------------------------- //

export interface NetworkSummary {
  id: VirtualMachineType;
  virtualMachineType: VirtualMachineType;
  /** Number of currency configs living on this chain. */
  currencyCount: number;
  isActive: boolean;
}

/**
 * There is no networks endpoint — the networks panel is derived from the chains
 * the currency configs reference.
 */
export const summarizeNetworks = (configs: MappedNetworkCurrencyConfig[]): NetworkSummary[] => {
  const networks = new Map<VirtualMachineType, NetworkSummary>();

  configs.forEach(({ virtual_machine_type, status_type }) => {
    const network = networks.get(virtual_machine_type);
    const isActive = status_type === 'ACTIVE';

    if (!network) {
      networks.set(virtual_machine_type, {
        id: virtual_machine_type,
        virtualMachineType: virtual_machine_type,
        currencyCount: 1,
        isActive,
      });
      return;
    }

    network.currencyCount += 1;
    network.isActive = network.isActive || isActive;
  });

  return [...networks.values()];
};

// ----------------------------------------------------------------------------- //

/**
 * The search endpoint has no free-text parameter, so the term is matched against
 * the loaded page here. A currency is matched by its code and by either of its
 * names, which live in the currencies config rather than on the config rows.
 */
export const filterNetworkCurrencyGroups = (
  groups: NetworkCurrencyGroup[],
  search?: string | null,
  currencyMetaByCode?: Partial<Record<CurrencyType, EnhancedCurrencyMeta>>
): NetworkCurrencyGroup[] => {
  const term = search?.trim().toLowerCase();

  if (!term) return groups;

  return groups.filter(({ currencyType }) => {
    const meta = currencyMetaByCode?.[currencyType];

    return [currencyType, meta?.english_name, meta?.persian_name].some((value) =>
      value?.toLowerCase().includes(term)
    );
  });
};
