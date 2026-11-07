import type { AxiosError } from 'axios';

// ----------------------------------------------------------------------
// The envelope is the backoffice standard: `{ error, detail: { code, message_fa,
// message_en, ...additional_data } }`.
//
// TODO(backoffice): the duplicate-code error is not specified yet. This assumes
// `code: GIFT_CARD_CODE_DUPLICATE` with `detail.code_indexes` holding the positions
// in the request's `codes` array. A FastAPI-style `loc: ['body', 'codes', 2, 'code']`
// is read as well.

type Detail = Record<string, unknown>;

const detailOf = (error: unknown) => {
  const detail = (error as AxiosError<{ detail?: unknown }> | undefined)?.response?.data?.detail;
  return detail ?? null;
};

const objectDetail = (error: unknown): Detail | null => {
  const detail = detailOf(error);
  return detail && typeof detail === 'object' && !Array.isArray(detail) ? (detail as Detail) : null;
};

export const getStatus = (error: unknown) =>
  (error as AxiosError | undefined)?.response?.status ?? null;

export const isDuplicateCodeError = (error: unknown) =>
  objectDetail(error)?.code === 'GIFT_CARD_CODE_DUPLICATE';

/** Everything else that answers 409 means the order moved on under this admin. */
export const isOrderConflict = (error: unknown) =>
  getStatus(error) === 409 && !isDuplicateCodeError(error);

export const getMessage = (error: unknown): string | null => {
  const detail = objectDetail(error);
  const message = detail?.message_fa ?? detail?.message_en;
  return typeof message === 'string' && message ? message : null;
};

const indexFromLoc = (loc: unknown) => {
  if (!Array.isArray(loc)) return null;
  const at = loc.indexOf('codes');
  const index = at >= 0 ? loc[at + 1] : null;
  return typeof index === 'number' ? index : null;
};

/** The rows of the complete form the server refused. */
export const getDuplicateRows = (error: unknown): number[] => {
  const detail = detailOf(error);

  if (Array.isArray(detail)) {
    return detail
      .map((item) => indexFromLoc((item as Detail | null)?.loc))
      .filter((index): index is number => index !== null);
  }

  const indexes = objectDetail(error)?.code_indexes;
  return Array.isArray(indexes) ? indexes.filter((i): i is number => typeof i === 'number') : [];
};
