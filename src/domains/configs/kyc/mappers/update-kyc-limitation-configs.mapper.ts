import type {
  KYCLimitationConfigOutputDTOV1,
  UpdateKYCLimitationConfigRestInputDTOV1,
} from 'src/api/generated/api';

export const mapUpdateKycLimitationConfigsInput = ({
  id,
  ...rest
}: UpdateKYCLimitationConfigRestInputDTOV1 & {
  id: string;
}) => ({ id, ...rest });

export const mapUpdateKycLimitationConfigs = (config: KYCLimitationConfigOutputDTOV1) => ({
  ...config,
  id: config.kyc_limitation_config_uuid,
});
