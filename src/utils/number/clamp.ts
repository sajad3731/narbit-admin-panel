import type Decimal from "decimal.js";
import { CustomDecimal, decimalize } from "./decimal";

type Num = string | number | null | undefined | bigint;

export function calculateFee(
  amount: Num,
  rate: Num,    // e.g. "0.002" for 0.2%
  minFee: Num,
  maxFee: Num,
  dp = 8,
): Decimal {
  const raw = decimalize(amount).times(decimalize(rate));

  const clamped = CustomDecimal.min(
    CustomDecimal.max(raw, decimalize(minFee)),
    decimalize(maxFee),
  );

  // explicit mode, otherwise the clone's ROUND_DOWN is used
  return clamped.toDP(dp, CustomDecimal.ROUND_UP);
}