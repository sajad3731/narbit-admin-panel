import type { UserSummaryOutputDTOV1 } from 'src/api/generated/api';

export const mapUser = (user: UserSummaryOutputDTOV1) => ({
  id: user.user_uuid,
  fullName: `${user.first_name || ''} ${user.last_name || ''}`,
  mobile: user.phone_number,
  nationalCode: user.national_code,
  level: user.kyc_level_type,
  status: user.status_type,
  email: user.email,
  registeredAt: user.created_at,
});
