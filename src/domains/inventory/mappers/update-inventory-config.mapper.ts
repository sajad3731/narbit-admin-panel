import type {
  CreateOTCProviderInventoryConfigRestInputDTOV1,
  CurrencyType,
  UpdateOTCProviderInventoryConfigRestInputDTOV1,
} from 'src/api/generated/api';

import { normalizeAndTrimDecimal, toRialByCurrency } from 'src/utils/number';

import { type InventoryEnforcementMode } from '../../../types/inventory-movement.types';

export interface MappedCreateInventoryConfigInput {
  providerName: string;
  currencyType: CurrencyType;
  desiredBalance: number | string;
  trackMovements?: boolean;
  enforcementMode?: InventoryEnforcementMode;
  warnDeviationPercent?: number | string | null;
  alertDeviationPercent?: number | string | null;
}

export const mapCreateInventoryConfigInput = (
  input: MappedCreateInventoryConfigInput
): CreateOTCProviderInventoryConfigRestInputDTOV1 => ({
  provider_name: input.providerName,
  currency_type: input.currencyType,
  // `desired_balance` follows the config currency → toman→rial only for IRR.
  desired_balance: toRialByCurrency(input.desiredBalance, input.currencyType),
  track_movements: input.trackMovements,
  enforcement_mode: input.enforcementMode,
  warn_deviation_percent: normalizeAndTrimDecimal(input.warnDeviationPercent),
  alert_deviation_percent: normalizeAndTrimDecimal(input.alertDeviationPercent),
});

export interface MappedUpdateInventoryConfigInput {
  currencyType: string;
  desiredBalance: number | string;
  trackMovements?: boolean | null;
  enforcementMode?: InventoryEnforcementMode | null;
  warnDeviationPercent?: number | string | null;
  alertDeviationPercent?: number | string | null;
}

export const mapUpdateInventoryConfigInput = (
  input: MappedUpdateInventoryConfigInput
): UpdateOTCProviderInventoryConfigRestInputDTOV1 => ({
  // `desired_balance` follows the config currency → toman→rial only for IRR.
  desired_balance: toRialByCurrency(input.desiredBalance, input.currencyType),
  track_movements: input.trackMovements ?? null,
  enforcement_mode: input.enforcementMode ?? null,
  warn_deviation_percent: normalizeAndTrimDecimal(input.warnDeviationPercent),
  alert_deviation_percent: normalizeAndTrimDecimal(input.alertDeviationPercent),
});
