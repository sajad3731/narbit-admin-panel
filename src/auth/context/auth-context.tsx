import type { KeycloakUserType } from 'src/types/keycloak.types';

import { createContext } from 'react';

export const AuthContext = createContext<
  | {
      user: KeycloakUserType | null;
      roles: string[];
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
