const ROOTS = {
  AUTHENTICATION: '/authentication',
  USERS: '/users',
  FINANCIAL: '/financial',
  FEATURES: '/features',
  NOTIFICATIONS: '/notifications',
  CONFIGS: '/configs',
};

// ----------------------------------------------------------------------

export const paths = {
  home: '/',
  // USERS
  users: {
    root: `${ROOTS.USERS}`,
    new: `${ROOTS.USERS}/new`,
    // view: (id: string) => `${ROOTS.USERS}/${id}`,
  },
  // AUTHENTICATION
  auth: {
    root: `${ROOTS.AUTHENTICATION}`,
    root1: `${ROOTS.AUTHENTICATION}/1`,
    root2: `${ROOTS.AUTHENTICATION}/2`,
  },
  // FINANCIAL
  financial: {
    root: `${ROOTS.FINANCIAL}`,
  },
  // FEATURES
  features: {
    root: `${ROOTS.FEATURES}`,
  },
  // NOTIFICATIONS
  notifications: {
    root: `${ROOTS.NOTIFICATIONS}`,
  },
  // CONFIGS
  configs: {
    root: `${ROOTS.CONFIGS}`,
  },
  // ERRORS
  errors: {
    page403: '/error/403',
    page404: '/error/404',
    page500: '/error/500',
  },
};
