import { toEnglishDigits } from '@/utils/number/digits';

// ----------------------------------------------------------------------
// A pasted list becomes the same CSV the upload endpoint takes (AN-8:
// header + `phone_number,user_uuid`, one identifier per row), so there is one
// server path for both and the row numbers it reports back still line up.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface PastedAudience {
  csv: string;
  rows: number;
  phones: number;
  uuids: number;
}

/** One identifier per line (commas, semicolons and tabs also separate). */
export function pastedListToCsv(text: string): PastedAudience {
  const tokens = toEnglishDigits(text)
    .split(/[\n\r,;\t]+/)
    .map((token) => token.trim().replace(/^"|"$/g, ''))
    .filter(Boolean);

  let phones = 0;
  let uuids = 0;
  const lines = tokens.map((token) => {
    if (UUID.test(token)) {
      uuids += 1;
      return `,${token.toLowerCase()}`;
    }
    phones += 1;
    // Grouping marks only; the backend decides whether the number exists.
    return `${token.replace(/[\s()-]/g, '')},`;
  });

  return {
    csv: ['phone_number,user_uuid', ...lines].join('\n'),
    rows: lines.length,
    phones,
    uuids,
  };
}
