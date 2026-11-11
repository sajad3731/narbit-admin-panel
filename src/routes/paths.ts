const ROOTS = {
  USERS: '/users',
  VERIFICATION: '/verification',
  FINANCIAL: '/financial',
  CONTENT: '/content',
  CONFIGS: '/configs',
  BANNERS: '/banners',
  MARKETING: '/marketing',
  GIFT_CARDS: '/gift-cards',
  ANNOUNCEMENTS: '/announcements',
};

// ----------------------------------------------------------------------

export const paths = {
  home: '/',
  // USERS
  users: {
    root: `${ROOTS.USERS}`,
    details: `${ROOTS.USERS}/:id`,
  },
  // VERIFICATION
  verification: {
    root: `${ROOTS.VERIFICATION}`,
    kyc: `${ROOTS.VERIFICATION}/kyc`,
    kyb: `${ROOTS.VERIFICATION}/kyb`,
  },
  // FINANCIAL
  financial: {
    root: `${ROOTS.FINANCIAL}`,
    accountToAccount: `${ROOTS.FINANCIAL}/account-to-account`,
    cardToCard: `${ROOTS.FINANCIAL}/card-to-card`,
    tomanWithdraw: `${ROOTS.FINANCIAL}/toman-withdraw`,
    unassignedPayments: `${ROOTS.FINANCIAL}/unassigned-payments`,
    cryptoDepositWithdraw: `${ROOTS.FINANCIAL}/crypto-deposit-withdraw`,
    inventory: {
      root: `${ROOTS.FINANCIAL}/inventory`,
      transactions: `${ROOTS.FINANCIAL}/inventory/transactions`,
      pnlHistory: `${ROOTS.FINANCIAL}/inventory/pnl-history`,
    },
    otc: {
      root: `${ROOTS.FINANCIAL}/otc`,
      settlements: `${ROOTS.FINANCIAL}/otc/settlements`,
    },
    manualTrade: `${ROOTS.FINANCIAL}/manual-trade`,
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
  // ANNOUNCEMENTS
  announcements: {
    root: `${ROOTS.ANNOUNCEMENTS}`,
    create: `${ROOTS.ANNOUNCEMENTS}/create`,
    edit: `${ROOTS.ANNOUNCEMENTS}/:id`,
  },
  // MARKETING
  marketing: {
    root: `${ROOTS.MARKETING}`,
    giftCodes: `${ROOTS.MARKETING}/gift-codes`,
    campaigns: `${ROOTS.MARKETING}/campaigns`,
    manualTransfers: `${ROOTS.MARKETING}/manual-transfers`,
  },
  // GIFT CARDS
  giftCards: {
    root: `${ROOTS.GIFT_CARDS}`,
    platforms: `${ROOTS.GIFT_CARDS}/platforms`,
    regions: `${ROOTS.GIFT_CARDS}/platforms/:id`,
    amounts: `${ROOTS.GIFT_CARDS}/platforms/:id/regions/:regionId`,
    queue: `${ROOTS.GIFT_CARDS}/queue`,
    order: `${ROOTS.GIFT_CARDS}/queue/:id`,
    reports: `${ROOTS.GIFT_CARDS}/reports`,
    discountCodes: `${ROOTS.GIFT_CARDS}/discount-codes`,
    discountCodeNew: `${ROOTS.GIFT_CARDS}/discount-codes/new`,
    discountCode: `${ROOTS.GIFT_CARDS}/discount-codes/:id`,
    discountCodeEdit: `${ROOTS.GIFT_CARDS}/discount-codes/:id/edit`,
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
  },
  // ERRORS
  errors: {
    page403: '/error/403',
    page404: '/error/404',
    page500: '/error/500',
  },
};
