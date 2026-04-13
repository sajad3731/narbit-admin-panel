import { useEffect } from 'react';

import keycloak from 'src/lib/keycloak';

import { SplashScreen } from 'src/components/loading-screen';

import { useAuthContext } from '../context/use-auth-context';

type AuthGuardProps = { children: React.ReactNode };

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { authenticated, loading } = useAuthContext();

  useEffect(() => {
    if (!loading && !authenticated) {
      keycloak.login({ redirectUri: import.meta.env.VITE_REDIRECT_URI });
    }
  }, [authenticated, loading]);

  if (loading || !authenticated) return <SplashScreen />;

  return <>{children}</>;
};
