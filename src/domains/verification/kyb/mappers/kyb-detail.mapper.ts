import type { GetLegalIdentityDetailOutputDTOV1 } from '@/api/generated/api';

import { removePhoneCountryPrefix } from '@/utils/number';

export interface MappedKybDetail extends ReturnType<typeof mapKybDetail> {
  id: string;
}

export const mapKybDetail = ({
  legal_identity_uuid,
  registered_phone_number,
  ...data
}: GetLegalIdentityDetailOutputDTOV1) => ({
  id: legal_identity_uuid,
  registered_phone_number: removePhoneCountryPrefix(registered_phone_number),
  ...data,
});
