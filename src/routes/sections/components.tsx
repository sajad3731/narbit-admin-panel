import type { RouteObject } from 'react-router';

import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { MainLayout } from 'src/layouts/main';

// ----------------------------------------------------------------------

export const componentsRoutes: RouteObject[] = [
  {
    path: 'components',
    element: (
      <Suspense>
        <MainLayout>
          <Outlet />
        </MainLayout>
      </Suspense>
    ),
    children: [],
  },
];
