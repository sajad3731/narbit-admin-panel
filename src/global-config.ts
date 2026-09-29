import packageJson from '../package.json';

// ----------------------------------------------------------------------

export type ConfigValue = {
  appName: string;
  appVersion: string;
  serverUrl: string;
  assetsDir: string;
  auth: {
    skip: boolean;
    redirectPath: string;
  };
  stablecoinPrecision: string;
};

// ----------------------------------------------------------------------

export const CONFIG: ConfigValue = {
  appName: 'Narbit',
  appVersion: packageJson.version,
  serverUrl: import.meta.env.VITE_SERVER_URL ?? '',
  assetsDir: import.meta.env.VITE_ASSETS_DIR ?? '',
  auth: {
    skip: false,
    redirectPath: '',
  },
  // Last resort for the USD stablecoins only: read before the currencies config
  // has loaded anywhere, or for a code it does not return. Every other figure is
  // cut to the precision the backend sends — see `formatAmountByCurrency`.
  stablecoinPrecision: '0.001',
};
