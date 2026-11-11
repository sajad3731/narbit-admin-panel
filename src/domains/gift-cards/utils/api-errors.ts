import type { AxiosError } from 'axios';

// ----------------------------------------------------------------------
// The backoffice envelope: `{ error, detail: { code, message_fa, message_en,
// ...additional_data } }`.

type Detail = Record<string, unknown>;

const detailOf = (error: unknown): Detail | null => {
  const detail = (error as AxiosError<{ detail?: unknown }> | undefined)?.response?.data?.detail;
  return detail && typeof detail === 'object' && !Array.isArray(detail) ? (detail as Detail) : null;
};

/** The order moved on under this admin: another operator, the user, or a racing write. */
const ORDER_CONFLICT_CODES = new Set([
  'GIFT_CARD_ORDER_NOT_CLAIMABLE',
  'GIFT_CARD_ORDER_NOT_IN_PROGRESS',
  'GIFT_CARD_ORDER_NOT_REJECTABLE',
  'GIFT_CARD_ORDER_NOT_DELIVERED',
  'GIFT_CARD_ORDER_CONCURRENT_MODIFICATION',
  'GIFT_CARD_CODE_ALREADY_VOIDED',
]);

export const getStatus = (error: unknown) =>
  (error as AxiosError | undefined)?.response?.status ?? null;

export const getErrorCode = (error: unknown): string | null => {
  const code = detailOf(error)?.code;
  return typeof code === 'string' && code ? code : null;
};

export const isOrderConflict = (error: unknown) =>
  ORDER_CONFLICT_CODES.has(String(detailOf(error)?.code));

export const isDuplicateCodeError = (error: unknown) =>
  detailOf(error)?.code === 'GIFT_CARD_DUPLICATE_CODE';

export const getMessage = (error: unknown): string | null => {
  const detail = detailOf(error);
  const message = detail?.message_fa ?? detail?.message ?? detail?.message_en;
  return typeof message === 'string' && message ? message : null;
};

/**
 * The rows of the complete form the server refused, in `detail.code_indexes`.
 *
 * TODO(backoffice): GIFT_CARD_DUPLICATE_CODE does not send this yet, only the order
 * uuid. A one-row form needs no index; with several rows the caller can only say
 * that one of them is taken.
 */
export const getDuplicateRows = (error: unknown): number[] => {
  const indexes = detailOf(error)?.code_indexes;
  return Array.isArray(indexes) ? indexes.filter((i): i is number => typeof i === 'number') : [];
};
