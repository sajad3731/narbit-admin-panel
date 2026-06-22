import { useEffect } from 'react';

import keycloak from '@/lib/keycloak';

import { SplashScreen } from '@/components/loading-screen';

import { useAuthContext } from '@/auth/context/use-auth-context';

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
