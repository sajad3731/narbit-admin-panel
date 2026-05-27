import type {
  KYCLimitationConfigOutputDTOV1,
  UpdateKYCLimitationConfigRestInputDTOV1,
} from 'src/api/generated/api';

import { tomanToRialString } from 'src/utils/money-api';

export const mapUpdateKycLimitationConfigsInput = ({
  id,
  fiat_maximum_deposit_amount_24h_irr,
  fiat_maximum_withdraw_amount_24h_irr,
  fiat_maximum_automatic_withdraw_amount_24h_irr,
  crypto_maximum_deposit_amount_24h_irr,
  crypto_maximum_withdraw_amount_24h_irr,
  crypto_maximum_automatic_withdraw_amount_24h_irr,
  ...rest
}: UpdateKYCLimitationConfigRestInputDTOV1 & {
  id: string;
}) => ({
  id,
  fiat_maximum_deposit_amount_24h_irr: tomanToRialString(fiat_maximum_deposit_amount_24h_irr)!,
  fiat_maximum_withdraw_amount_24h_irr: tomanToRialString(fiat_maximum_withdraw_amount_24h_irr)!,
  fiat_maximum_automatic_withdraw_amount_24h_irr: tomanToRialString(
    fiat_maximum_automatic_withdraw_amount_24h_irr
  )!,
  crypto_maximum_deposit_amount_24h_irr: tomanToRialString(crypto_maximum_deposit_amount_24h_irr)!,
  crypto_maximum_withdraw_amount_24h_irr: tomanToRialString(
    crypto_maximum_withdraw_amount_24h_irr
  )!,
  crypto_maximum_automatic_withdraw_amount_24h_irr: tomanToRialString(
    crypto_maximum_automatic_withdraw_amount_24h_irr
  )!,
  ...rest,
});

export const mapUpdateKycLimitationConfigs = (config: KYCLimitationConfigOutputDTOV1) => ({
  ...config,
  id: config.kyc_limitation_config_uuid,
});
