import type { GetUserOutputDTOV1 } from 'src/api/generated/api';

import { createContext } from 'react';

// ----------------------------------------------------------------------

export const AuthContext = createContext<
  | {
      user: GetUserOutputDTOV1 | null;
      accessToken: string | null;
      loading: boolean;
      authenticated: boolean;
      unauthenticated: boolean;
      checkUserSession: () => Promise<void>;
      login: () => void; // ← اضافه کن
      updateToken: () => Promise<void>; // ← اضافه کن
    }
  | undefined
>(undefined);
