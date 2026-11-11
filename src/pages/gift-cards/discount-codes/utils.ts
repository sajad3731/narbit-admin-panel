import type { GiftCardDiscountCodeOutputDTOV1 } from '@/api/generated/api';
import type { TranslateFn } from '@/types/schema.types';

import { rateToPercent } from '@/domains/gift-cards/utils/discount-rules';
import { paths } from '@/routes/paths';
import { fTehranDateTime } from '@/utils/date/tehran-time';
import { fNumber } from '@/utils/number';

// ----------------------------------------------------------------------

export const DISCOUNT_TAB = {
  details: 'details',
  audience: 'audience',
  orders: 'orders',
} as const;

export const discountPath = (id: string, tab?: string) => {
  const path = paths.giftCards.discountCode.replace(':id', id);
  return tab ? `${path}?tab=${tab}` : path;
};

export const discountEditPath = (id: string) => paths.giftCards.discountCodeEdit.replace(':id', id);

// ----------------------------------------------------------------------

type Value = Pick<GiftCardDiscountCodeOutputDTOV1, 'discount_rate' | 'target_type'>;

/** `۲۰٪ از کارمزد` / `۲۰٪ از مبلغ کل`: what the code takes off, as one phrase. */
export const fDiscountValue = (t: TranslateFn, { discount_rate, target_type }: Value) =>
  t(`gift-card.discount.value.${target_type}`, {
    percent: fNumber(rateToPercent(discount_rate), { maximumFractionDigits: 4 }),
  });

export const fRial = (t: TranslateFn, value: string | number) =>
  t('gift-card.discount.rial', { amount: fNumber(value, { maximumFractionDigits: 0 }) });

/** The code's window is Tehran time whichever zone the admin's browser is in. */
export const fWindowDate = (value: string | null | undefined) => fTehranDateTime(value) ?? '-';

// ----------------------------------------------------------------------

const regionNames = new Map<string, Intl.DisplayNames | null>();

/** `US` → `ایالات متحده`; falls back to the bare code where the browser has no name. */
export const countryName = (code: string, lang: string) => {
  if (!regionNames.has(lang)) {
    try {
      regionNames.set(lang, new Intl.DisplayNames([lang], { type: 'region' }));
    } catch {
      regionNames.set(lang, null);
    }
  }

  try {
    return regionNames.get(lang)?.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
};

// ----------------------------------------------------------------------

/** Makes Excel read the Persian cells as UTF-8. */
const BOM = String.fromCharCode(0xfeff);

/** Hands a small text file to the browser: the sample audience CSV and the failed rows. */
export const downloadCsv = (filename: string, rows: (string | number | null | undefined)[][]) => {
  const escape = (cell: string | number | null | undefined) => {
    const text = cell === null || cell === undefined ? '' : String(cell);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csv = rows.map((row) => row.map(escape).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([`${BOM}${csv}\n`], { type: 'text/csv;charset=utf-8' }));

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
