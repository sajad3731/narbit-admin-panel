// ----------------------------------------------------------------------
// The user panel's look, copied by value so the admin preview does not inherit
// the admin theme. Source: the user panel's shadcn/ui kit (neutral theme,
// `libs/uikit/src/styles/globals.css`) and its alert / dialog / vaul drawer
// components. The panel runs RTL, Persian, IRANYekanX with Persian digits.
// Keep in step with the user panel when its kit changes.

export type ClientScheme = 'light' | 'dark';

export type ClientTokens = {
  background: string;
  /** Page background from 1024px up (`lg:bg-primary-foreground`). */
  pageDesktop: string;
  foreground: string;
  card: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  /** `border-input`, the outline button's border. */
  input: string;
  overlay: string;
  skeleton: string;
};

export const CLIENT_TOKENS: Record<ClientScheme, ClientTokens> = {
  light: {
    background: '#ffffff',
    pageDesktop: '#fafafa',
    foreground: '#0a0a0a',
    card: '#ffffff',
    primary: '#171717',
    primaryForeground: '#fafafa',
    secondary: '#f5f5f5',
    secondaryForeground: '#171717',
    muted: '#f5f5f5',
    mutedForeground: '#737373',
    border: '#e5e5e5',
    input: '#e5e5e5',
    overlay: 'rgba(0, 0, 0, 0.8)',
    skeleton: '#f0f0f0',
  },
  dark: {
    background: '#0a0a0a',
    pageDesktop: '#171717',
    foreground: '#fafafa',
    card: '#171717',
    primary: '#e5e5e5',
    primaryForeground: '#171717',
    secondary: '#262626',
    secondaryForeground: '#fafafa',
    muted: '#262626',
    mutedForeground: '#a1a1a1',
    border: 'rgba(255, 255, 255, 0.1)',
    input: 'rgba(255, 255, 255, 0.15)',
    overlay: 'rgba(0, 0, 0, 0.8)',
    skeleton: '#232323',
  },
};

/** Variant tones for the admin's own swatches. */
export type ClientTone = { border: string; bg: string; text: string; icon: string };

const TONES: Record<ClientScheme, Record<string, ClientTone>> = {
  light: {
    INFO: {
      border: 'rgba(43, 127, 255, 0.4)',
      bg: 'rgba(43, 127, 255, 0.05)',
      text: '#1447e6',
      icon: '#2b7fff',
    },
    SUCCESS: {
      border: 'rgba(22, 163, 74, 0.4)',
      bg: 'rgba(22, 163, 74, 0.06)',
      text: '#008236',
      icon: '#16a34a',
    },
    WARNING: {
      border: 'rgba(254, 154, 0, 0.4)',
      bg: 'rgba(254, 154, 0, 0.1)',
      text: '#973c00',
      icon: '#e17100',
    },
    ERROR: {
      border: 'rgba(231, 0, 11, 0.5)',
      bg: 'rgba(231, 0, 11, 0.05)',
      text: '#e7000b',
      icon: '#e7000b',
    },
    PROMO: {
      border: 'rgba(255, 92, 0, 0.4)',
      bg: 'rgba(255, 92, 0, 0.08)',
      text: '#9f2d00',
      icon: '#ff5c00',
    },
  },
  dark: {
    INFO: {
      border: 'rgba(81, 162, 255, 0.4)',
      bg: 'rgba(43, 127, 255, 0.08)',
      text: '#8ec5ff',
      icon: '#51a2ff',
    },
    SUCCESS: {
      border: 'rgba(34, 197, 94, 0.4)',
      bg: 'rgba(34, 197, 94, 0.08)',
      text: '#7bf1a8',
      icon: '#22c55e',
    },
    WARNING: {
      border: 'rgba(254, 154, 0, 0.4)',
      bg: 'rgba(254, 154, 0, 0.1)',
      text: '#ffd230',
      icon: '#fe9a00',
    },
    ERROR: { border: '#ff6467', bg: 'rgba(255, 100, 103, 0.08)', text: '#ff6467', icon: '#ff6467' },
    PROMO: {
      border: 'rgba(255, 92, 0, 0.45)',
      bg: 'rgba(255, 92, 0, 0.12)',
      text: '#ffb86a',
      icon: '#ff8a3d',
    },
  },
};

export const clientTone = (scheme: ClientScheme, variant: string): ClientTone =>
  TONES[scheme][variant] ?? TONES[scheme].INFO;

/** The Library's `Alert-RTL`: a tint with text, icon and button in one colour. */
export type ClientAlertTone = { bg: string; fg: string };

type ClientAlertType = 'default' | 'destructive' | 'warning' | 'info';

const ALERT_TONES: Record<ClientScheme, Record<ClientAlertType, ClientAlertTone>> = {
  light: {
    default: { bg: 'rgba(9, 9, 11, 0.1)', fg: '#09090b' },
    destructive: { bg: 'rgba(239, 68, 68, 0.16)', fg: '#dc2626' },
    warning: { bg: 'rgba(234, 179, 8, 0.16)', fg: '#ca8a04' },
    info: { bg: 'rgba(59, 130, 246, 0.16)', fg: '#2563eb' },
  },
  dark: {
    default: { bg: 'rgba(255, 255, 255, 0.1)', fg: '#ffffff' },
    destructive: { bg: 'rgba(239, 68, 68, 0.16)', fg: '#fca5a5' },
    warning: { bg: 'rgba(234, 179, 8, 0.16)', fg: '#ffbe99' },
    info: { bg: 'rgba(59, 130, 246, 0.16)', fg: '#93c5fd' },
  },
};

// The Library has no green or brand tint, so SUCCESS and PROMO read as default.
const ALERT_TYPE_BY_VARIANT: Record<string, ClientAlertType> = {
  INFO: 'info',
  SUCCESS: 'default',
  WARNING: 'warning',
  ERROR: 'destructive',
  PROMO: 'default',
};

export const clientAlertTone = (scheme: ClientScheme, variant: string): ClientAlertTone => {
  const type = Object.prototype.hasOwnProperty.call(ALERT_TYPE_BY_VARIANT, variant)
    ? ALERT_TYPE_BY_VARIANT[variant]
    : 'info';
  return ALERT_TONES[scheme][type];
};

/** The icon on the modal's title line (`VARIANT_STYLES` in the panel). */
const MODAL_ICON: Record<ClientScheme, Record<string, string>> = {
  light: {
    INFO: '#155dfc',
    SUCCESS: '#00a63e',
    WARNING: '#e17100',
    ERROR: '#e7000b',
    PROMO: '#171717',
  },
  dark: {
    INFO: '#51a2ff',
    SUCCESS: '#05df72',
    WARNING: '#ffb900',
    ERROR: '#ff6467',
    PROMO: '#e5e5e5',
  },
};

export const clientModalIconColor = (scheme: ClientScheme, variant: string): string =>
  Object.prototype.hasOwnProperty.call(MODAL_ICON[scheme], variant)
    ? MODAL_ICON[scheme][variant]
    : MODAL_ICON[scheme].INFO;

export const CLIENT_FONT = "'IRANYekanXVF', 'IRANYekanXFaNum', Tahoma, system-ui, sans-serif";

/** Below this the panel swaps the centered dialog for a bottom drawer (uikit `useIsMobile`). */
export const CLIENT_DRAWER_BELOW = 768;

/** Shadow of the panel's dialog (`shadow-lg`). */
export const CLIENT_DIALOG_SHADOW =
  '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)';
