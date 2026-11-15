import type { KeycloakUserType } from '@/types/keycloak.types';

import { useSetState } from 'minimal-shared/hooks';
import { useRef, useMemo, useEffect, useCallback } from 'react';

import keycloak from '@/lib/keycloak';

import { fetchMyRoles } from '@/auth/utils/me-permissions';
import { expireSession, loginAndReturn, signOut } from '@/auth/utils/keycloak-redirect';

import { AuthContext } from '../context/auth-context';

// ------------------------------------------------------------------------

// *This flag is for checking the Keycloak initialization only for first load of app
let keycloakInitialized = false;

// ------------------------------------------------------------------------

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

  // *One roles request at a time; a refresh that lands meanwhile shares it
  const rolesRequest = useRef<Promise<string[] | null> | null>(null);

  // *Roles come from `/me/permissions`, not the token. Resolves to null on failure.
  const loadRoles = useCallback((): Promise<string[] | null> => {
    if (!rolesRequest.current) {
      rolesRequest.current = fetchMyRoles()
        .catch((error) => {
          console.error('Loading admin roles failed:', error);
          return null;
        })
        .finally(() => {
          rolesRequest.current = null;
        });
    }
    return rolesRequest.current;
  }, []);

  // *After a token refresh: pick up role changes made in Keycloak. A failed
  // refetch keeps the roles already loaded instead of locking the admin out.
  const refreshRoles = useCallback(async () => {
    const roles = await loadRoles();
    if (roles) setState({ roles });
  }, [loadRoles, setState]);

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
        let userInfo: KeycloakUserType;
        try {
          // *Override the initial type with our custom type
          userInfo = (await keycloak.loadUserInfo()) as unknown as KeycloakUserType;
        } catch (error) {
          // *The userinfo endpoint can fail on its own (CORS, a missing `openid`
          // scope, a network blip) while the session is valid. Treating that as
          // signed out sends AuthGuard back to Keycloak, which bounces straight
          // back here — a redirect loop. The token carries the same profile
          // claims, so fall back to it.
          console.error('Keycloak userinfo failed, using the token claims:', error);
          userInfo = (keycloak.idTokenParsed ??
            keycloak.tokenParsed) as unknown as KeycloakUserType;
        }

        // *`loading` stays true until the roles arrive; none on failure
        const roles = (await loadRoles()) ?? [];

        setState({
          user: userInfo,
          roles,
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
  }, [setState, loadRoles]);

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
        const refreshed = await keycloak.updateToken(60);
        setState({ accessToken: keycloak.token ?? null });
        if (refreshed) refreshRoles();
      } catch {
        expireSession();
      }
    }, 60_000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.accessToken]);

  const checkAuthenticated = state.user && state.accessToken ? 'authenticated' : 'unauthenticated';

  const status = state.loading ? 'loading' : checkAuthenticated;

  // Both go through the fixed landing URL — see `keycloak-redirect.ts`. Login
  // parks the current page first so the admin comes back to it.
  const login = useCallback(() => {
    loginAndReturn();
  }, []);

  const logout = useCallback(() => {
    signOut();
  }, []);

  const updateToken = useCallback(async () => {
    try {
      const refreshed = await keycloak.updateToken(30);
      // *Set new data after the token has been refreshed
      setState({ accessToken: keycloak.token ?? null });
      if (refreshed) refreshRoles();
    } catch {
      expireSession();
    }
  }, [setState, refreshRoles]);

  // *Handle token expiration event
  useEffect(() => {
    keycloak.onTokenExpired = async () => {
      try {
        const refreshed = await keycloak.updateToken(30);
        setState({ accessToken: keycloak.token ?? null });
        if (refreshed) refreshRoles();
      } catch {
        expireSession();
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
