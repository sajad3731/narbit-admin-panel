import type { Dayjs } from 'dayjs';
import type { InitOptions } from 'i18next';
import type { Theme, Components } from '@mui/material/styles';

import resourcesToBackend from 'i18next-resources-to-backend';

// MUI Core Locales
import { faIR as faIRCore } from '@mui/material/locale';
// MUI Date Pickers Locales
import { enUS as enUSDate, faIR as faIRDate } from '@mui/x-date-pickers/locales';
// MUI Data Grid Locales
import { enUS as enUSDataGrid, faIR as faIRDataGrid } from '@mui/x-data-grid/locales';

// ----------------------------------------------------------------------

// Supported languages
export const supportedLngs = ['fa', 'en'] as const;
export type LangCode = (typeof supportedLngs)[number];

// Fallback and default namespace
export const fallbackLng: LangCode = 'fa';
export const defaultNS = 'common';

// Namespaces that should always be loaded and used as lookup fallbacks,
// regardless of the active namespace of a given `useTranslate(...)` call.
// `validation` holds all the zod/form error messages, so any schema can
// resolve them through the `t` it receives without each screen having to
// explicitly load the namespace.
// `messages` holds every toast/snackbar string and is preloaded so it can be
// resolved synchronously from non-React code too (e.g. the axios layer).
export const fallbackNS = ['common', 'validation', 'messages'] as const;

// Storage config
export const storageConfig = {
  cookie: { key: 'i18next', autoDetection: false },
  localStorage: { key: 'i18nextLng', autoDetection: false },
} as const;

// ----------------------------------------------------------------------

/**
 * @countryCode https://flagcdn.com/en/codes.json
 * @adapterLocale https://github.com/iamkun/dayjs/tree/master/src/locale
 * @numberFormat https://simplelocalize.io/data/locales/
 */

export type LangOption = {
  value: LangCode;
  label: string;
  countryCode: string;
  adapterLocale?: string;
  numberFormat: { code: string; currency: string };
  systemValue?: { components: Components<Theme> };
};

// Date.getDay() / Dayjs.day(): 0=Sun … 6=Sat
const FA_WEEKDAYS = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'] as const;

const getWeekdayIndex = (date: Dayjs | Date): number =>
  date instanceof Date ? date.getDay() : date.day();

const faPickerComponents: Components<Theme> = {
  MuiDateCalendar: {
    defaultProps: {
      dayOfWeekFormatter: (date: Dayjs | Date) => FA_WEEKDAYS[getWeekdayIndex(date)],
    },
  },
};

export const allLangs: LangOption[] = [
  {
    value: 'fa',
    label: 'Persian',
    countryCode: 'IR',
    adapterLocale: 'fa',
    numberFormat: { code: 'fa-IR', currency: 'IRR' },
    systemValue: {
      components: {
        ...faIRCore.components,
        ...faIRDate.components,
        ...faIRDataGrid.components,
        ...faPickerComponents,
      },
    },
  },
  {
    value: 'en',
    label: 'English',
    countryCode: 'GB',
    adapterLocale: 'en',
    numberFormat: { code: 'en-US', currency: 'USD' },
    systemValue: {
      components: { ...enUSDate.components, ...enUSDataGrid.components },
    },
  },
];

// ----------------------------------------------------------------------

export const i18nResourceLoader = resourcesToBackend(
  (lang: LangCode, namespace: string) => import(`./langs/${lang}/${namespace}.json`)
);

export function i18nOptions(lang = fallbackLng, namespace = defaultNS): InitOptions {
  // Always preload the fallback namespaces (e.g. `validation`) alongside the
  // requested one so cross-namespace fallback lookups resolve synchronously.
  const ns = Array.from(new Set([namespace, ...fallbackNS]));

  return {
    // debug: true,
    supportedLngs,
    fallbackLng,
    lng: lang,
    /********/
    fallbackNS: [...fallbackNS],
    defaultNS,
    ns,
    // React already escapes rendered text; i18next's own escaping would show
    // `/` in interpolated dates and paths as `&#x2F;`.
    interpolation: { escapeValue: false },
  };
}

export function getCurrentLang(lang?: string): LangOption {
  const fallbackLang = allLangs.find((l) => l.value === fallbackLng) ?? allLangs[0];

  if (!lang) {
    return fallbackLang;
  }

  return allLangs.find((l) => l.value === lang) ?? fallbackLang;
}
