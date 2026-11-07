/** One code per line, blanks dropped. Lines are never logged or kept beyond the form. */
export const parsePastedCodes = (text: string) =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/**
 * The backend's duplicate check (data-model changes §C): trim, upper-case, strip
 * `-` and spaces. Same rule here, so a typo inside the form is caught before submit.
 */
export const normaliseCode = (code: string) => code.replace(/[\s-]/g, '').toUpperCase();
