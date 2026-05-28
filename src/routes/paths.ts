const ROOTS = {
  KYC: '/authentication',
  USERS: '/users',
  FINANCIAL: '/financial',
  FEATURES: '/features',
  NOTIFICATIONS: '/notifications',
  CONFIGS: '/configs',
  BANNERS: '/banners',
  INVENTORY: '/inventory',
  OTC: '/otc',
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
      edit: `${ROOTS.CONFIGS}/markets/:id`,
    },
  },
  // BANNERS
  banners: {
    root: `${ROOTS.BANNERS}`,
    details: `${ROOTS.BANNERS}/:id`,
  },
  // INVENTORY
  inventory: {
    root: `${ROOTS.INVENTORY}`,
    movements: `${ROOTS.INVENTORY}/movements`,
    configs: {
      root: `${ROOTS.INVENTORY}/configs`,
      edit: `${ROOTS.INVENTORY}/configs/:uuid`,
    },
    alerts: `${ROOTS.INVENTORY}/alerts`,
    reports: `${ROOTS.INVENTORY}/reports`,
  },
  // OTC
  otc: {
    root: `${ROOTS.OTC}`,
    settlements: `${ROOTS.OTC}/settlements`,
  },
  // ERRORS
  errors: {
    page403: '/error/403',
    page404: '/error/404',
    page500: '/error/500',
  },
};
