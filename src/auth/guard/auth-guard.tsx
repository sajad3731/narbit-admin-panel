import { useState } from 'react';

import { useRouter, usePathname } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';

import { useAuthContext } from '../hooks';

// ----------------------------------------------------------------------

type AuthGuardProps = {
  children: React.ReactNode;
};

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { authenticated, loading } = useAuthContext();

  const [isChecking, setIsChecking] = useState(true);

  const createRedirectPath = (currentPath: string) => {
    const queryString = new URLSearchParams({ returnTo: pathname }).toString();
    return `${currentPath}?${queryString}`;
  };

  const checkPermissions = async (): Promise<void> => {
    if (loading) {
      return;
    }

    if (!authenticated) {
      const { method } = CONFIG.auth;

      const redirectPath = createRedirectPath('');

      router.replace(redirectPath);

      return;
    }

    setIsChecking(false);
  };

  // useEffect(() => {
  //   checkPermissions();
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [authenticated, loading]);

  // if (isChecking) {
  //   return <SplashScreen />;
  // }

  return <>{children}</>;
}
