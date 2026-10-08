import Decimal from "decimal.js";

export const CustomDecimal = Decimal.clone({
  rounding: Decimal.ROUND_DOWN,
  toExpNeg: -18,
});

export const decimalize = (
  value: string | number | null | undefined | bigint,
  dp?: number
): Decimal => {
  if (dp) {
    return new CustomDecimal(value || 0).toDP(dp);
  }

  return new CustomDecimal(value || 0);
};