import type { AppConfigOutputDTOV1 } from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export type MappedSearchAppConfigs = ReturnType<typeof mapSearchAppConfigs>;

export const mapSearchAppConfigs = (config: AppConfigOutputDTOV1) => config;
