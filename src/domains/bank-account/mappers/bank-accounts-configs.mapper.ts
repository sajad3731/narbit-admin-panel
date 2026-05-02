import type { BankMeta } from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedBankAccountsConfigs {
  code: string;
  enName: string;
  name: string;
  cardPrefix: string[];
  sheba: string[];
  logo: string;
}

export const mapBankAccountsConfigs = (bank: BankMeta): MappedBankAccountsConfigs => ({
  code: bank.code,
  enName: bank.english_name,
  name: bank.persian_name,
  cardPrefix: bank.card_prefix,
  sheba: bank.sheba_code,
  logo: bank.logo_url,
});
