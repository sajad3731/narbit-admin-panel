const ROOTS = {
  KYC: '/authentication',
  USERS: '/users',
  FINANCIAL: '/financial',
  FEATURES: '/features',
  NOTIFICATIONS: '/notifications',
  CONFIGS: '/configs',
  BANNERS: '/banners',
};

// ----------------------------------------------------------------------

export const paths = {
  home: '/',
  // USERS
  users: {
    root: `${ROOTS.USERS}`,
    details: `${ROOTS.USERS}/:id`,
  },
  // KYC
  kyc: {
    root: `${ROOTS.KYC}`,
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
    markets: {
      root: `${ROOTS.CONFIGS}/markets`,
      details: `${ROOTS.CONFIGS}/markets/:id`,
    },
  },
  // BANNERS
  banners: {
    root: `${ROOTS.BANNERS}`,
    details: `${ROOTS.BANNERS}/:id`,
  },
  // ERRORS
  errors: {
    page403: '/error/403',
    page404: '/error/404',
    page500: '/error/500',
  },
};
