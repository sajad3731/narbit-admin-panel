export const hasOtcRead = (roles: string[]): boolean =>
  roles.some((r) => ['admin:otc:read', 'admin:otc:write', 'admin:otc', 'admin:admin'].includes(r));

export const hasOtcWrite = (roles: string[]): boolean =>
  roles.some((r) => ['admin:otc:write', 'admin:otc', 'admin:admin'].includes(r));

export const OTC_READ_ROLES = [
  'admin:otc:read',
  'admin:otc:write',
  'admin:otc',
  'admin:admin',
] as const;
