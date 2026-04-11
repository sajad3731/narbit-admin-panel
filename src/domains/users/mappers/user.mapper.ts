export const mapUser = (user: any) => ({
  id: user.uuid,
  email: user.email,
  phone: user.phone_number,
  status: user.status,
  kycLevel: user.kyc_level,
  createdAt: user.created_at,
});
