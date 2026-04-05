import type { RouteObject } from 'react-router';

import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { AuthSplitLayout } from 'src/layouts/auth-split';

import { SplashScreen } from 'src/components/loading-screen';

import { GuestGuard } from 'src/auth/guard';

// ----------------------------------------------------------------------

/** **************************************
 * Jwt
 *************************************** */
const Jwt = {};

const authJwt = {
  path: 'jwt',
  children: [
    {
      path: 'sign-in',
      element: (
        <GuestGuard>
          <AuthSplitLayout
            slotProps={{
              section: { title: 'Hi, Welcome back' },
            }}
          >
            {/* <Jwt.SignInPage /> */}
          </AuthSplitLayout>
        </GuestGuard>
      ),
    },
    {
      path: 'sign-up',
      element: (
        <GuestGuard>
          <AuthSplitLayout>{/* <Jwt.SignUpPage /> */}</AuthSplitLayout>
        </GuestGuard>
      ),
    },
  ],
};

/** **************************************
 * Amplify
 *************************************** */
const Amplify = {};

const authAmplify = {
  path: 'amplify',
  children: [
    {
      path: 'sign-in',
      element: (
        <GuestGuard>
          <AuthSplitLayout
            slotProps={{
              section: { title: 'Hi, Welcome back' },
            }}
          >
            {/* <Amplify.SignInPage /> */}
          </AuthSplitLayout>
        </GuestGuard>
      ),
    },
    {
      path: 'sign-up',
      element: (
        <GuestGuard>
          <AuthSplitLayout>{/* <Amplify.SignUpPage /> */}</AuthSplitLayout>
        </GuestGuard>
      ),
    },
    {
      path: 'verify',
      element: <AuthSplitLayout>{/* <Amplify.VerifyPage /> */}</AuthSplitLayout>,
    },
    {
      path: 'reset-password',
      element: <AuthSplitLayout>{/* <Amplify.ResetPasswordPage /> */}</AuthSplitLayout>,
    },
    {
      path: 'update-password',
      element: <AuthSplitLayout>{/* <Amplify.UpdatePasswordPage /> */}</AuthSplitLayout>,
    },
  ],
};

/** **************************************
 * Firebase
 *************************************** */
const Firebase = {};

const authFirebase = {
  path: 'firebase',
  children: [
    {
      path: 'sign-in',
      element: (
        <GuestGuard>
          <AuthSplitLayout
            slotProps={{
              section: { title: 'Hi, Welcome back' },
            }}
          >
            {/* <Firebase.SignInPage /> */}
          </AuthSplitLayout>
        </GuestGuard>
      ),
    },
    {
      path: 'sign-up',
      element: (
        <GuestGuard>
          <AuthSplitLayout>{/* <Firebase.SignUpPage /> */}</AuthSplitLayout>
        </GuestGuard>
      ),
    },
    {
      path: 'verify',
      element: <AuthSplitLayout>{/* <Firebase.VerifyPage /> */}</AuthSplitLayout>,
    },
    {
      path: 'reset-password',
      element: <AuthSplitLayout>{/* <Firebase.ResetPasswordPage /> */}</AuthSplitLayout>,
    },
  ],
};

/** **************************************
 * Auth0
 *************************************** */
const Auth0 = {};

const authAuth0 = {
  path: 'auth0',
  children: [
    {
      path: 'sign-in',
      element: (
        <GuestGuard>
          <AuthSplitLayout
            slotProps={{
              section: { title: 'Hi, Welcome back' },
            }}
          >
            {/* <Auth0.SignInPage /> */}
          </AuthSplitLayout>
        </GuestGuard>
      ),
    },
    {
      path: 'callback',
      element: (
        <GuestGuard>
          <>{/* <Auth0.CallbackPage /> */}</>
        </GuestGuard>
      ),
    },
  ],
};

/** **************************************
 * Supabase
 *************************************** */
const Supabase = {};

const authSupabase = {
  path: 'supabase',
  children: [
    {
      path: 'sign-in',
      element: (
        <GuestGuard>
          <AuthSplitLayout
            slotProps={{
              section: { title: 'Hi, Welcome back' },
            }}
          >
            {/* <Supabase.SignInPage /> */}
          </AuthSplitLayout>
        </GuestGuard>
      ),
    },
    {
      path: 'sign-up',
      element: (
        <GuestGuard>
          <AuthSplitLayout>{/* <Supabase.SignUpPage /> */}</AuthSplitLayout>
        </GuestGuard>
      ),
    },
    {
      path: 'verify',
      element: <AuthSplitLayout>{/* <Supabase.VerifyPage /> */}</AuthSplitLayout>,
    },
    {
      path: 'reset-password',
      element: <AuthSplitLayout>{/* <Supabase.ResetPasswordPage /> */}</AuthSplitLayout>,
    },
    {
      path: 'update-password',
      element: <AuthSplitLayout>{/* <Supabase.UpdatePasswordPage /> */}</AuthSplitLayout>,
    },
  ],
};

// ----------------------------------------------------------------------

export const authRoutes: RouteObject[] = [
  {
    path: 'auth',
    element: (
      <Suspense fallback={<SplashScreen />}>
        <Outlet />
      </Suspense>
    ),
    children: [authJwt, authAmplify, authFirebase, authAuth0, authSupabase],
  },
];
