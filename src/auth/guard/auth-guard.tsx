import { useEffect } from 'react';

import keycloak from '@/lib/keycloak';

import { SplashScreen } from '@/components/loading-screen';

import { useAuthContext } from '@/auth/context/use-auth-context';

type AuthGuardProps = { children: React.ReactNode };

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { authenticated, loading } = useAuthContext();

  useEffect(() => {
    if (!loading && !authenticated) {
      // Come back to the page that was asked for, not to a fixed landing URL.
      // The silent SSO check fails whenever the browser withholds the Keycloak
      // cookie from its iframe (third-party cookie blocking), so this login
      // round-trip runs on ordinary reloads of a deep link — sending it to a
      // constant would drop the URL the admin actually opened.
      keycloak.login({ redirectUri: window.location.href });
    }
  }, [authenticated, loading]);

  if (loading || !authenticated) return <SplashScreen />;

  return <>{children}</>;
};
