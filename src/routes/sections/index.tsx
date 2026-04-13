import type { RouteObject } from 'react-router';

import { NotFound } from 'src/pages/error/404';

import { dashboardRoutes } from './dashboard';

// ----------------------------------------------------------------------

export const routesSection: RouteObject[] = [
  // Dashboard
  ...dashboardRoutes,

  // No match
  { path: '*', element: <NotFound /> },
];
