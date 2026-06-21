import type { RouteObject } from 'react-router';

import { NotFound } from '@/pages/error/404';

import { dashboardRoutes } from './dashboard';

// ----------------------------------------------------------------------

export const routesSection: RouteObject[] = [
  // Dashboard
  ...dashboardRoutes,

  // No match
  { path: '*', element: <NotFound /> },
];
