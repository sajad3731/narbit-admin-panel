import type { GetUserOutputDTOV1 } from 'src/api/generated/api';

import { createContext } from 'react';

export const AuthContext = createContext<
  | {
      user: GetUserOutputDTOV1 | null;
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
