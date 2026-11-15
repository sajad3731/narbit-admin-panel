import type { KeycloakUserType } from '@/types/keycloak.types';

import { createContext } from 'react';

export const AuthContext = createContext<
  | {
      user: KeycloakUserType | null;
      roles: string[];
      /** The roles could not be loaded; `roles` is empty because unknown, not denied. */
      rolesError: boolean;
      reloadRoles: () => Promise<void>;
      accessToken: string | null;
      loading: boolean;
      authenticated: boolean;
      unauthenticated: boolean;
      checkUserSession: () => Promise<void>;
      login: () => void;
      logout: () => void;
      updateToken: () => Promise<void>;
    }
  | undefined
>(undefined);
