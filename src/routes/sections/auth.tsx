import type { RouteObject } from 'react-router';

import { Outlet } from 'react-router';
import { lazy, Suspense } from 'react';

import { AuthSplitLayout } from 'src/layouts/auth-split';

import { LoadingScreen } from 'src/components/loading-screen';

import { AuthGuard } from 'src/auth/guard';

import { paths } from '../paths';
import { usePathname } from '../hooks';

// ----------------------------------------------------------------------

const SignIn = lazy(() => import('src/pages/auth/sign-in'));
const SignUp = lazy(() => import('src/pages/auth/sign-up'));

// ----------------------------------------------------------------------

const AuthOutlet = () => {
  const pathname = usePathname();
  return (
    <AuthGuard>
      <AuthSplitLayout>
        <Suspense key={pathname} fallback={<LoadingScreen />}>
          <Outlet />
        </Suspense>
      </AuthSplitLayout>
    </AuthGuard>
  );
};

// ----------------------------------------------------------------------

export const authRoutes: RouteObject[] = [
  {
    element: <AuthOutlet />,
    children: [
      { path: paths.login.signIn, element: <SignIn /> },
      { path: paths.login.signUp, element: <SignUp /> },
    ],
  },
];
