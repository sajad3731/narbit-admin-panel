import type { GetUserOutputDTOV1 } from 'src/api/generated/api';

export const mapUser = (user: GetUserOutputDTOV1) => ({
  id: user.user_uuid,
  email: user.email,
  phone: user.phone_number,
  status: user.status_type,
  kycLevel: user.kyc_level_type,
  userType: user.user_type,
  createdAt: user.created_at,
});
