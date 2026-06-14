import type { CurrencyType } from 'src/api/generated/api';
import { formatByCurrenciesObject } from 'src/utils/number';

type rowType = {
  balance: string;
  currency_type: CurrencyType;
};

export const mapProviderInventoryBalance = ({ balance, currency_type, ...row }: rowType) => ({
  // API returns the balance in the asset's base unit (rial for IRR). Convert to the
  // display unit here (rial → toman for IRR) so the UI layer never converts.
  balance: formatByCurrenciesObject(balance, currency_type),
  currency_type,
  ...row,
});
