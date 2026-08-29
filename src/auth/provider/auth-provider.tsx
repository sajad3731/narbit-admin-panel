import type { KeycloakUserType } from '@/types/keycloak.types';

import { useSetState } from 'minimal-shared/hooks';
import { useMemo, useEffect, useCallback } from 'react';

import keycloak from '@/lib/keycloak';

import { jwtDecode } from '@/auth/utils/utils';

import { AuthContext } from '../context/auth-context';

// ------------------------------------------------------------------------

// *This flag is for checking the Keycloak initialization only for first load of app
let keycloakInitialized = false;

// ------------------------------------------------------------------------

// *Extract user roles from the received data
const extractRoles = (token: string | undefined): string[] => {
  if (!token) return [];
  try {
    const decoded = jwtDecode(token) as {
      realm_access?: { roles: string[] };
      resource_access?: Record<string, { roles: string[] }>;
    };
    return decoded?.realm_access?.roles ?? [];
  } catch {
    return [];
  }
};

interface AuthProviderState {
  user: KeycloakUserType | null;
  roles: string[];
  accessToken: string | null;
  loading: boolean;
}

type AuthProviderProps = {
  children: React.ReactNode;
};

// ------------------------------------------------------------------------

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { state, setState } = useSetState<AuthProviderState>({
    user: null,
    roles: [],
    loading: true,
    accessToken: null,
  });

  const checkUserSession = useCallback(async () => {
    if (keycloakInitialized) return;
    keycloakInitialized = true;
    try {
      const authenticated = await keycloak.init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        checkLoginIframe: false,
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
      });

      if (authenticated) {
        // *Override the initial type with our custom type
        const userInfo = await (keycloak.loadUserInfo() as unknown as KeycloakUserType);

        setState({
          user: userInfo,
          roles: extractRoles(keycloak.token),
          accessToken: keycloak.token ?? null,
          loading: false,
        });
      } else {
        setState({ user: null, accessToken: keycloak.token ?? null, loading: false });
      }
    } catch (error) {
      console.error('Keycloak init failed:', error);
      setState({ user: null, accessToken: null, loading: false });
    }
  }, [setState]);

  // *First time user session check
  useEffect(() => {
    checkUserSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // *Token refresh every 60 seconds
  useEffect(() => {
    if (!state.accessToken) return undefined;

    const interval = setInterval(async () => {
      try {
        await keycloak.updateToken(60);
        setState({ accessToken: keycloak.token ?? null });
      } catch {
        keycloak.logout();
      }
    }, 60_000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.accessToken]);

  const checkAuthenticated = state.user && state.accessToken ? 'authenticated' : 'unauthenticated';

  const status = state.loading ? 'loading' : checkAuthenticated;

  // Login returns to wherever the admin already is; only logout goes to the
  // fixed landing URL, since the page left behind is no longer readable.
  const login = useCallback(() => {
    keycloak.login({
      redirectUri: window.location.href,
    });
  }, []);

  const logout = useCallback(() => {
    keycloak.logout({
      redirectUri: import.meta.env.VITE_REDIRECT_URI,
    });
  }, []);

  const updateToken = useCallback(async () => {
    try {
      await keycloak.updateToken(30);
      // *Set new data after the token has been refreshed
      setState({
        accessToken: keycloak.token ?? null,
        roles: extractRoles(keycloak.token),
      });
    } catch {
      keycloak.logout();
    }
  }, [setState]);

  // *Handle token expiration event
  useEffect(() => {
    keycloak.onTokenExpired = async () => {
      try {
        await keycloak.updateToken(30);
        setState({ accessToken: keycloak.token ?? null });
      } catch {
        keycloak.logout();
      }
    };

    return () => {
      keycloak.onTokenExpired = undefined;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const memoizedValue = useMemo(
    () => ({
      user: state.user || null,
      roles: state.roles,
      accessToken: state.accessToken || null,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
      checkUserSession,
      login,
      updateToken,
      logout,
    }),
    [checkUserSession, login, updateToken, state, status, logout]
  );

  return <AuthContext value={memoizedValue}>{children}</AuthContext>;
};
