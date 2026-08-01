import type {
  NationalIdLookupOutputDTOV1,
  UpdateLegalIdentityRegistryRestInputDTOV1,
} from '@/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedUpdateLegalRegistryInput extends Partial<NationalIdLookupOutputDTOV1> {
  id: string;
  national_id?: string | null;
}

export const mapUpdateLegalRegistryInput = ({
  id,
  ...data
}: MappedUpdateLegalRegistryInput): {
  legalIdentityUuid: string;
  data: UpdateLegalIdentityRegistryRestInputDTOV1;
} => ({
  legalIdentityUuid: id,
  data,
});
