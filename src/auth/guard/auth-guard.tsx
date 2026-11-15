import { useEffect } from 'react';

import { SplashScreen } from '@/components/loading-screen';

import { useAuthContext } from '@/auth/context/use-auth-context';
import { loginAndReturn } from '@/auth/utils/keycloak-redirect';

import { RolesError } from './roles-error';

type AuthGuardProps = { children: React.ReactNode };

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { authenticated, loading, rolesError } = useAuthContext();

  useEffect(() => {
    // The silent SSO check fails whenever the browser withholds the Keycloak
    // cookie from its iframe (third-party cookie blocking), so this round trip
    // also runs on ordinary reloads of a deep link — the page is parked first so
    // the admin lands back on it.
    if (!loading && !authenticated) loginAndReturn();
  }, [authenticated, loading]);

  if (loading || !authenticated) return <SplashScreen />;

  if (rolesError) return <RolesError />;

  return <>{children}</>;
};
