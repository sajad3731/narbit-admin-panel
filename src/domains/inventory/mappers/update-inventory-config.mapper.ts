import type {
  CreateOTCProviderInventoryConfigRestInputDTOV1,
  UpdateOTCProviderInventoryConfigRestInputDTOV1,
} from 'src/api/generated/api';

import { type InventoryEnforcementMode } from '../../../types/inventory-movement.types';

export interface MappedCreateInventoryConfigInput {
  providerName: string;
  currencyType: string;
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
  desired_balance: input.desiredBalance,
  track_movements: input.trackMovements,
  enforcement_mode: input.enforcementMode,
  warn_deviation_percent: input.warnDeviationPercent ?? null,
  alert_deviation_percent: input.alertDeviationPercent ?? null,
});

export interface MappedUpdateInventoryConfigInput {
  desiredBalance: number | string;
  trackMovements?: boolean | null;
  enforcementMode?: InventoryEnforcementMode | null;
  warnDeviationPercent?: number | string | null;
  alertDeviationPercent?: number | string | null;
}

export const mapUpdateInventoryConfigInput = (
  input: MappedUpdateInventoryConfigInput
): UpdateOTCProviderInventoryConfigRestInputDTOV1 => ({
  desired_balance: input.desiredBalance,
  track_movements: input.trackMovements ?? null,
  enforcement_mode: input.enforcementMode ?? null,
  warn_deviation_percent: input.warnDeviationPercent ?? null,
  alert_deviation_percent: input.alertDeviationPercent ?? null,
});
