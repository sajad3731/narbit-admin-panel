import type { GetUserOutputDTOV1 } from 'src/api/generated/api';

import { useSetState } from 'minimal-shared/hooks';
import { useMemo, useEffect, useCallback } from 'react';

import keycloak from 'src/lib/keycloak';

import { jwtDecode } from 'src/auth/utils/utils';

import { AuthContext } from '../context/auth-context';

let keycloakInitialized = false;

function extractRoles(token: string | undefined): string[] {
  if (!token) return [];
  try {
    const decoded = jwtDecode(token) as {
      realm_access?: { roles: string[] };
      resource_access?: Record<string, { roles: string[] }>;
    };
    // realm-level roles (global)
    return decoded?.realm_access?.roles ?? [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------

type AuthProviderProps = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const { state, setState } = useSetState<{
    user: GetUserOutputDTOV1 | null;
    roles: string[]; // ← اضافه شد
    accessToken: string | null;
    loading: boolean;
  }>({ user: null, roles: [], loading: true, accessToken: null });

  const checkUserSession = useCallback(async () => {
    if (keycloakInitialized) return;
    keycloakInitialized = true;
    try {
      const authenticated = await keycloak.init({
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        pkceMethod: 'S256',
        checkLoginIframe: false, // ✅ iframe check رو غیرفعال میکنه
      });

      if (authenticated) {
        setState({
          user: null, // ← نتیجه API call
          roles: extractRoles(keycloak.token), // ← اضافه شد
          accessToken: keycloak.token ?? null,
          loading: false,
        });
      } else {
        setState({ user: null, accessToken: null, loading: false });
      }
    } catch (error) {
      keycloakInitialized = false;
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
        roles: extractRoles(keycloak.token), // ← sync بعد از refresh
      });
    } catch {
      keycloak.logout();
    }
  }, [setState]);

  const memoizedValue = useMemo(
    () => ({
      user: state.user || null,
      roles: state.roles, // ← اضافه شد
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
