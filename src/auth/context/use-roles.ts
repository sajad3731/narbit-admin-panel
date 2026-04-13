import { useAuthContext } from './use-auth-context';

export const useRoles = () => {
  const { roles } = useAuthContext();

  return {
    roles,
    hasRole: (role: string) => roles.includes(role),
    hasAnyRole: (allowedRoles: string[]) => allowedRoles.some((r) => roles.includes(r)),
  };
};
