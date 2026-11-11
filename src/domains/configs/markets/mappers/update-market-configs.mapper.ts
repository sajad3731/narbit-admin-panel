import type {
  CurrencyType,
  OTCMarketStatusType,
  UpdateOTCMarketConfigRestInputDTOV1,
} from '@/api/generated/api';

import { percent, toRialByCurrency } from '@/utils/number';

// ================================================================= //

/** Whole-number counts (days, ticks) only; an empty field stays unsent. */
export const toOptionalNumber = (value?: string) => (value ? Number(value) : undefined);

export interface MappedUpdateMarketConfigsInput {
  id: string;
  status: OTCMarketStatusType;
  priceTickSize: number | string;
  quoteAmountTickSize: number | string;
  baseAmountTickSize: number | string;
  maxOrderAttemptCount: number;
  minOrderValue: string;
  maxOrderValue: string;
  spreadRate: number | string;
  priceValidity: number;
  displayPosition: number;
  quoteCurrency: CurrencyType;
  is_limit_order_enabled?: boolean;
  limit_order_max_lifetime_days?: string;
  limit_trigger_confirm_ticks?: string;
  limit_price_max_distance_pct?: string;
}

export const mapUpdateMarketConfigsInput = (
  input: MappedUpdateMarketConfigsInput
): UpdateOTCMarketConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  status_type: input.status,
  price_tick_size: input.priceTickSize,
  quote_amount_tick_size: input.quoteAmountTickSize,
  base_amount_tick_size: input.baseAmountTickSize,
  max_order_attempt_count: input.maxOrderAttemptCount,
  // Form holds toman for IRR; convert to rial for the backend (others pass through).
  min_order_value: toRialByCurrency(input.minOrderValue, input.quoteCurrency),
  max_order_value: toRialByCurrency(input.maxOrderValue, input.quoteCurrency),
  spread_rate: percent(input.spreadRate),
  price_validity_seconds: input.priceValidity,
  display_position: input.displayPosition,
  is_limit_order_enabled: input.is_limit_order_enabled,
  limit_order_max_lifetime_days: toOptionalNumber(input.limit_order_max_lifetime_days),
  limit_trigger_confirm_ticks: toOptionalNumber(input.limit_trigger_confirm_ticks),
  // Form holds a percent, the API a rate; an empty cap stays unsent.
  limit_price_max_distance_pct: input.limit_price_max_distance_pct
    ? percent(input.limit_price_max_distance_pct)
    : undefined,
  // An emptied distance cap only goes away when asked to; omitting it keeps the old value.
  clear_limit_price_max_distance_pct: !input.limit_price_max_distance_pct,
});
