// user.mapper.ts
import type { UserSummaryOutputDTOV1 } from 'src/api/generated/api';

export const mapUser = (user: UserSummaryOutputDTOV1) => ({
  id: user.user_uuid,
  userType: user.user_type,
  status: user.status_type,
  kycLevel: user.kyc_level_type,
});
