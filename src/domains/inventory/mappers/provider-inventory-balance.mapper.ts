import type { CurrencyType } from 'generated-api';
import { toRialByCurrency } from 'src/utils/number';

type rowType = {
  balance: string;
  currency_type: CurrencyType;
};

export const mapProviderInventoryBalance = ({ balance, currency_type, ...row }: rowType) => ({
  balance: toRialByCurrency(balance, currency_type),
  currency_type,
  ...row,
});
