// Stands in for the Keycloak provider: always signed in, with every permission.
import { useMemo, useEffect, useState } from 'react';

import { AuthContext } from '@/auth/context/auth-context';
import { fetchMyRoles } from '@/auth/utils/me-permissions';

const USER = {
  sub: '00000000-0000-4000-8000-000000000000',
  name: 'Demo Admin',
  preferred_username: 'demo.admin',
  given_name: 'Demo',
  family_name: 'Admin',
  email: 'demo.admin@example.com',
  email_verified: true,
  realm_access: { roles: [] },
};

const noop = () => {};
const resolved = async () => {};

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const [roles, setRoles] = useState<string[] | null>(null);

  useEffect(() => {
    fetchMyRoles().then(setRoles);
  }, []);

  const value = useMemo(
    () => ({
      user: USER,
      roles: roles ?? [],
      rolesError: false,
      reloadRoles: resolved,
      accessToken: 'demo',
      loading: roles === null,
      authenticated: roles !== null,
      unauthenticated: false,
      checkUserSession: resolved,
      login: noop,
      updateToken: resolved,
      // Nothing to sign out of: start the demo over.
      logout: () => window.location.assign('/'),
    }),
    [roles]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
