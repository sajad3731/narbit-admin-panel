import { axiosInstance } from '@/api/client/axios';

// ----------------------------------------------------------------------

export const ME_PERMISSIONS_URL = '/api/v1/admin/me/permissions';

type MePermissionsResponse = { username: string; roles: string[] };

/**
 * The admin's effective realm roles (composites already expanded). They are
 * not in the access token any more — it would be ~40 KB — so they are read
 * from the backend. Rejects like any API call; the caller decides the fallback.
 */
export const fetchMyRoles = async (): Promise<string[]> => {
  const response = await axiosInstance<MePermissionsResponse>({
    url: ME_PERMISSIONS_URL,
    method: 'GET',
  });
  return response.roles;
};
