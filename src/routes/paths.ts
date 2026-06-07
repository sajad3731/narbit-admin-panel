const ROOTS = {
  USERS: '/users',
  KYC: '/authentication',
  FINANCIAL: '/financial',
  CONTENT: '/content',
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
    accountToAccount: `${ROOTS.FINANCIAL}/account-to-account`,
    cardToCard: `${ROOTS.FINANCIAL}/card-to-card`,
    tomanWithdraw: `${ROOTS.FINANCIAL}/toman-withdraw`,
    cryptoWithdraw: `${ROOTS.FINANCIAL}/crypto-withdraw`,
  },
  // CONFIGS
  configs: {
    root: `${ROOTS.CONFIGS}`,
    notifications: `${ROOTS.CONFIGS}/notifications`,
    features: `${ROOTS.CONFIGS}/features`,
    appVersions: `${ROOTS.CONFIGS}/app-versions`,
    markets: {
      root: `${ROOTS.CONFIGS}/markets`,
      create: `${ROOTS.CONFIGS}/markets/create`,
      edit: `${ROOTS.CONFIGS}/markets/:id`,
    },
    kycLimitations: `${ROOTS.CONFIGS}/kyc-limitations`,
    networks: `${ROOTS.CONFIGS}/networks`,
    platformBankAccounts: `${ROOTS.CONFIGS}/platform-bank-accounts`,
    fiatConfig: `${ROOTS.CONFIGS}/fiat-config`,
  },
  // BANNERS
  banners: {
    root: `${ROOTS.BANNERS}`,
    details: `${ROOTS.BANNERS}/:id`,
  },
  // CONTENT
  content: {
    root: `${ROOTS.CONTENT}`,
    categories: {
      root: `${ROOTS.CONTENT}/categories`,
      create: `${ROOTS.CONTENT}/categories/create`,
      edit: `${ROOTS.CONTENT}/categories/:id`,
    },
    articles: {
      root: `${ROOTS.CONTENT}/articles`,
      create: `${ROOTS.CONTENT}/articles/create`,
      edit: `${ROOTS.CONTENT}/articles/:id`,
    },
    faqs: {
      root: `${ROOTS.CONTENT}/faqs`,
    },
    descriptions: {
      root: `${ROOTS.CONTENT}/descriptions`,
      create: `${ROOTS.CONTENT}/descriptions/create`,
      edit: `${ROOTS.CONTENT}/descriptions/:id`,
    },
    site: {
      root: `${ROOTS.CONTENT}/site`,
    },
    files: {
      root: `${ROOTS.CONTENT}/files`,
    },
    inventory: {
      root: `${ROOTS.CONTENT}/inventory`,
      movements: `${ROOTS.CONTENT}/inventory/movements`,
      configs: {
        root: `${ROOTS.CONTENT}/inventory/configs`,
        edit: `${ROOTS.CONTENT}/inventory/configs/:uuid`,
      },
      alerts: `${ROOTS.CONTENT}/inventory/alerts`,
      reports: `${ROOTS.CONTENT}/inventory/reports`,
    },
    otc: {
      root: `${ROOTS.CONTENT}/otc`,
      settlements: `${ROOTS.CONTENT}/otc/settlements`,
    },
  },
  // ERRORS
  errors: {
    page403: '/error/403',
    page404: '/error/404',
    page500: '/error/500',
  },
};
