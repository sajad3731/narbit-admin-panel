import type { CurrencyType, InventoryDigestOutputDTOV1 } from '@/api/generated/api';
import type { AmountPrecisionMeta } from '@/utils/number';

import { addDecimalStrings, formatAmountByCurrency } from '@/utils/number';

/** The currencies config's metas by code — digest rows embed none of their own. */
type MetaByCode = Partial<Record<string, AmountPrecisionMeta>>;

export type MappedInventoryDigest = ReturnType<typeof mapInventoryDigest>;

export const mapInventoryDigest = (data: InventoryDigestOutputDTOV1, metaByCode?: MetaByCode) => {
  // Rial → toman for IRR, the currency's precision otherwise.
  const amount = (value: string, currency: CurrencyType) =>
    formatAmountByCurrency(value, currency, metaByCode?.[currency]);

  const currencies = [...new Set(data.rows.map((row) => row.currency_type))];
  const rawTotal = (currency: CurrencyType) =>
    data.rows
      .filter((row) => row.currency_type === currency)
      .reduce<string>(
        (total, row) => addDecimalStrings(total, row.net_signed_amount) ?? total,
        '0'
      );

  return {
    ...data,
    rows: data.rows.map((row) => ({
      ...row,
      net_signed_amount: amount(row.net_signed_amount, row.currency_type),
    })),
    // Derived, no api counterpart: every provider's net of a currency, added up
    // on the raw amounts and then cut to its unit.
    totalByCurrency: Object.fromEntries(
      currencies.map((currency) => [currency, amount(rawTotal(currency), currency)])
    ) as Partial<Record<CurrencyType, string>>,
  };
};
