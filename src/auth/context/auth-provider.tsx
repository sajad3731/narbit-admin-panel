import type { GetUserOutputDTOV1 } from 'src/api/generated/api';

import { useSetState } from 'minimal-shared/hooks';
import { useMemo, useEffect, useCallback } from 'react';

import keycloak from 'src/lib/keycloak';

import { AuthContext } from './auth-context';

// ----------------------------------------------------------------------

type AuthProviderProps = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const { state, setState } = useSetState<{
    user: GetUserOutputDTOV1 | null;
    accessToken: string | null;
    loading: boolean;
  }>({ user: null, loading: true, accessToken: null });

  const checkUserSession = useCallback(async () => {
    try {
      const authenticated = await keycloak.init({
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        pkceMethod: 'S256',
      });

      if (authenticated) {
        // اینجا می‌تونی user رو از API بگیری
        setState({
          user: null, // ← نتیجه API call
          accessToken: keycloak.token ?? null,
          loading: false,
        });
      } else {
        setState({ user: null, accessToken: null, loading: false });
      }
    } catch (error) {
      console.error('Keycloak init failed:', error);
      setState({ user: null, accessToken: null, loading: false });
    }
  }, [setState]);

  useEffect(() => {
    checkUserSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // token refresh خودکار هر ۶۰ ثانیه
  useEffect(() => {
    if (!state.user) return undefined;

    const interval = setInterval(async () => {
      try {
        await keycloak.updateToken(60);
      } catch {
        keycloak.logout();
      }
    }, 60_000);

    return () => clearInterval(interval);
  }, [state.user]);

  // ----------------------------------------------------------------------

  const checkAuthenticated = state.user ? 'authenticated' : 'unauthenticated';
  const status = state.loading ? 'loading' : checkAuthenticated;

  const login = useCallback(() => {
    keycloak.login({
      redirectUri: window.location.origin,
    });
  }, []);

  const updateToken = useCallback(async () => {
    try {
      await keycloak.updateToken(30);
      setState({
        accessToken: keycloak.token ?? null,
      });
    } catch {
      keycloak.logout();
    }
  }, [setState]);

  const memoizedValue = useMemo(
    () => ({
      user: state.user || null,
      accessToken: state.accessToken || null,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
      checkUserSession,
      login,
      updateToken,
    }),
    [checkUserSession, login, updateToken, state, status]
  );

  return <AuthContext value={memoizedValue}>{children}</AuthContext>;
}
