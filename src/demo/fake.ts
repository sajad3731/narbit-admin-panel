// Fills a response shape from schema.json with plausible, entirely fictional values.
import schema from './schema.json';
import { banks, CURRENCY_CODES, currencies, logo, placeholderImage } from './configs';

export type Node = any;
export type Row = Record<string, any>;

export const DEFS = schema.defs as unknown as Record<string, Node>;

export const resolve = (node: Node): Node => (node && node.r ? DEFS[node.r] : node);

// ----------------------------------------------------------------------
// Seeded, so a reload shows the same data and edits are what disappears.

let seed = 20240101;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export const int = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;
export const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)];
const digits = (n: number) => Array.from({ length: n }, () => int(0, 9)).join('');

export const uuid = () =>
  'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => int(0, 15).toString(16));

// ----------------------------------------------------------------------

const FIRST = ['علی', 'مریم', 'رضا', 'سارا', 'محمد', 'زهرا', 'حسین', 'نگار', 'امیر', 'الهام'];
const LAST = ['احمدی', 'رضایی', 'محمدی', 'کریمی', 'حسینی', 'موسوی', 'جعفری', 'صادقی'];
const TITLES = [
  'جشنواره بهاره',
  'اطلاعیه سیستم',
  'طرح ویژه کاربران',
  'راهنمای خرید',
  'تنظیمات پایه',
];
const TEXT = 'این متن نمونه است و فقط برای نمایش ظاهر برنامه در نسخه آزمایشی استفاده می‌شود.';

const recentDate = (key: string) => {
  const future = /expire|ended|end_at|scheduled|_to$/.test(key);
  const offset = int(0, 45 * 24 * 60) * 60_000;
  return new Date(Date.now() + (future ? offset : -offset)).toISOString();
};

// True while filling an object that names a currency or market somewhere.
let currencyHint = false;

const amount = (currency?: string) => {
  if (currency === 'IRR') return String(int(1, 900) * 1_000_000);
  if (currency === 'BTC' || currency === 'ETH') return (random() * 3).toFixed(6);
  return (random() * 5000).toFixed(2);
};

const text = (key: string, row: Row, currency?: string): string => {
  if (/_uuid$|^uuid$|_id$|^id$/.test(key)) return uuid();
  if (/^day$/.test(key)) return recentDate(key).slice(0, 10);
  if (/_time$/.test(key)) return `${String(int(8, 20)).padStart(2, '0')}:00`;
  if (/usdt$|delta|drift|remainder|coefficient|variance|^TOTAL|^COUNT|bonus|usage|_unit$/.test(key))
    return amount();
  if (key === 'mime_type') return 'image/png';
  if (key === 'status_type') return 'ACTIVE';
  if (/^bank(_type|_code)?$/.test(key)) return pick(Object.keys(banks));
  if (/currency_type$/.test(key)) return pick(CURRENCY_CODES.slice(1));
  if (/^assigned_admin$|_by$/.test(key)) return 'demo.admin';
  if (/_type$|^kind$|^state$|^channel$|^priority$|^sound$|^tag$/.test(key)) return 'DEFAULT';
  if (/^city$|^province$/.test(key)) return 'تهران';
  if (/last4/.test(key)) return digits(4);
  if (/color/.test(key)) return '#00a76f';
  if (/path/.test(key)) return `/demo/${digits(6)}`;
  if (/_at$|_date$|^date|date_of|period_|_since$|_until$/.test(key)) return recentDate(key);
  if (/currency(_type|_code)?$|^base$|^quote$/.test(key)) return pick(CURRENCY_CODES.slice(1));
  if (/precision/.test(key)) return '0.01';
  if (/(logo|icon|image|hero|cover|badge|avatar|file)_?url$|^url$|file_url/.test(key))
    return /logo|icon|badge/.test(key) ? logo('NB', '#00a76f') : placeholderImage;
  if (/url|link/.test(key)) return 'https://example.com';
  if (/phone|mobile|landline/.test(key)) return `+98912${digits(7)}`;
  if (/national_(code|id)/.test(key)) return digits(10);
  if (/email/.test(key)) return `user${int(10, 999)}@example.com`;
  if (/card_number/.test(key)) return `610433${digits(10)}`;
  if (/sheba|iban/.test(key)) return `IR${digits(24)}`;
  if (/account_number/.test(key)) return digits(13);
  if (/postal/.test(key)) return digits(10);
  if (/first_name/.test(key)) return pick(FIRST);
  if (/last_name/.test(key)) return pick(LAST);
  if (/full_name|holder|owner|_by_admin$|^created_by|^updated_by|username/.test(key))
    return /admin|_by|username/.test(key) ? 'demo.admin' : `${pick(FIRST)} ${pick(LAST)}`;
  if (/percent|_rate$|^rate$|ratio/.test(key)) return (int(1, 90) / 1000).toString();
  if (
    /amount|balance|price|value|total|fee|available|blocked|profit|loss|volume|cap|limit|difference|minimum|maximum|^min|^max|pnl|reward|sum/.test(
      key
    )
  )
    // No currency on the row means rial, the platform default.
    return amount(
      currency ?? row.currency?.code ?? row.currency_meta?.code ?? (currencyHint ? undefined : 'IRR')
    );
  if (/address/.test(key))
    return key === 'address' && !row.network_type
      ? 'تهران، خیابان ولیعصر'
      : `0x${uuid().replace(/-/g, '')}`;
  if (/hash/.test(key))
    return `0x${uuid().replace(/-/g, '')}${uuid().replace(/-/g, '')}`.slice(0, 66);
  if (/html/.test(key)) return `<h2>${pick(TITLES)}</h2><p>${TEXT}</p>`;
  if (/ip_address/.test(key)) return `203.0.113.${int(1, 250)}`;
  if (/version/.test(key)) return `1.${int(0, 9)}.${int(0, 9)}`;
  if (/slug|identifier|content_key|^code$|_code$|number|reference|external/.test(key))
    return `NB-${digits(6)}`;
  if (/name_en|english/.test(key)) return `Sample ${int(1, 99)}`;
  if (/title|name|label|subject|question/.test(key)) return `${pick(TITLES)} ${int(1, 99)}`;
  return TEXT;
};

const enumValue = (key: string, values: readonly any[]) => {
  if (/currency/.test(key)) {
    const known = values.filter((v) => CURRENCY_CODES.includes(v) && v !== 'IRR');
    if (known.length) return pick(known);
  }
  return pick(values);
};

// ----------------------------------------------------------------------

export function fake(node: Node, key = '', row: Row = {}, depth = 0): any {
  if (node === 's') {
    if (key === 'quote_currency' || key === 'quote_currency_type') return 'IRR';
    return text(key, row, row.currency_type ?? row.quote_currency_type);
  }
  if (node === 'n') {
    if (/page_size/.test(key)) return 20;
    if (/^page$/.test(key)) return 1;
    if (/level/.test(key)) return int(0, 2);
    if (/priority|position|order$/.test(key)) return int(1, 10);
    return int(1, 120);
  }
  if (node === 'b') {
    if (/deleted|archived/.test(key)) return false;
    if (/active|enabled|published|verified/.test(key)) return random() > 0.2;
    return random() > 0.5;
  }
  if (!node || node === 'blob' || depth > 5) return null;
  if (node.e) return enumValue(key, node.e);
  if (node.a !== undefined) {
    return Array.from({ length: depth > 3 ? 0 : int(2, 4) }, () =>
      fake(node.a, key, row, depth + 1)
    );
  }
  const shape = resolve(node);
  if (!shape?.o) return shape?.e || typeof shape === 'string' ? fake(shape, key, row, depth) : {};

  // A bank's metadata: the real config entry, so the name and logo agree.
  if (/bank/.test(key) && shape.o.persian_name && shape.o.logo_url) {
    const own = row[key.replace(/_meta$/, '')] ?? row.bank_type ?? row.bank;
    return banks[own] ?? banks[pick(Object.keys(banks))];
  }
  if (/currency_meta$|^meta$/.test(key) && shape.o.precision) {
    const code = key.startsWith('irr') ? 'IRR' : key.startsWith('quote') ? 'IRR' : null;
    const own = row[key.replace('_meta', '_type')] ?? row.currency_type ?? row.base_currency_type;
    return currencies[code ?? own] ?? currencies.USDT;
  }

  const out: Row = {};
  const entries = Object.entries(shape.o);
  // Currencies first: amounts and currency metas are generated to match them.
  const first = (k: string) =>
    Number(k.endsWith('currency_type') || k === 'currency' || k.endsWith('currency_meta'));
  entries.sort(
    ([a], [b]) => first(b) - first(a)
  );
  const hinted = entries.some(([k]) => /currency|coin|symbol|market|network|asset/.test(k));
  entries.forEach(([name, child]) => {
    currencyHint = hinted;
    // Optional "why it failed" and soft-delete fields stay empty.
    out[name] = /reject|void_|deleted_at|error|fail|archived_at/.test(name)
      ? null
      : fake(child, name, { ...row, ...out }, depth + 1);
  });
  return out;
}
