import type { AxiosError } from 'axios';

// ----------------------------------------------------------------------
// The backend's 422 body is still open (OQ-5). Two shapes are read:
//   • FastAPI validation: `{ detail: [{ loc: [...], msg }] }`
//   • the backoffice error: `{ detail: { code, message_fa, message_en, … } }`
//     with the JSON path under `json_path` / `path` / `loc`, at the top level
//     of `detail` or inside `detail.data` / `detail.extra`.

export interface ApiFieldError {
  path: Array<string | number> | string;
  message: string;
}

type ErrorBody = { detail?: unknown };

export const getStatus = (error: unknown) =>
  (error as AxiosError | undefined)?.response?.status ?? null;

export const isVersionConflict = (error: unknown) => getStatus(error) === 409;

/** Client-side timeout or a gateway/server timeout from the dry-run. */
export const isTimeoutError = (error: unknown) => {
  const axiosError = error as AxiosError | undefined;
  return (
    axiosError?.code === 'ECONNABORTED' ||
    axiosError?.code === 'ETIMEDOUT' ||
    [408, 504].includes(getStatus(error) ?? 0)
  );
};

const errorBody = (error: unknown) =>
  ((error as AxiosError<Record<string, unknown>> | undefined)?.response?.data ?? {}) as Record<
    string,
    unknown
  >;

const errorDetail = (error: unknown) => {
  const detail = errorBody(error).detail;
  return detail && typeof detail === 'object' && !Array.isArray(detail)
    ? (detail as Record<string, unknown>)
    : undefined;
};

/** The machine code: `{ error }` at the top level, or `error` / `code` inside `detail`. */
export const getApiErrorCode = (error: unknown): string | null => {
  const detail = errorDetail(error);
  const code = errorBody(error).error ?? detail?.error ?? detail?.code;
  return typeof code === 'string' ? code : null;
};

/** `detail.message_fa`, the backend's own wording for the admin. */
export const getApiMessageFa = (error: unknown): string | null => {
  const message = errorDetail(error)?.message_fa;
  return typeof message === 'string' && message.trim() ? message : null;
};

const pickMessage = (o: Record<string, unknown>) =>
  String(o.message_fa ?? o.msg ?? o.message ?? o.message_en ?? '');

const pickPath = (o: Record<string, unknown> | undefined) =>
  (o?.json_path ?? o?.path ?? o?.loc) as ApiFieldError['path'] | undefined;

export function getApiFieldErrors(error: unknown): ApiFieldError[] {
  if (getStatus(error) !== 422) return [];
  const detail = ((error as AxiosError<ErrorBody>)?.response?.data ?? {}).detail;

  if (Array.isArray(detail)) {
    return detail
      .filter((d): d is Record<string, unknown> => !!d && typeof d === 'object')
      .map((d) => ({ path: pickPath(d) ?? [], message: pickMessage(d) }))
      .filter((e) => (Array.isArray(e.path) ? e.path.length > 0 : !!e.path));
  }

  if (detail && typeof detail === 'object') {
    const d = detail as Record<string, unknown>;
    const path =
      pickPath(d) ??
      pickPath(d.data as Record<string, unknown> | undefined) ??
      pickPath(d.extra as Record<string, unknown> | undefined);
    return path ? [{ path, message: pickMessage(d) }] : [];
  }

  return [];
}

const pathSegments = (path: ApiFieldError['path']) =>
  Array.isArray(path)
    ? path.map(String)
    : path
        .replace(/^\$\.?/, '')
        .replace(/\[(\d+)\]/g, '.$1')
        .split(/[./]/)
        .filter(Boolean);

export const isRulePath = (path: ApiFieldError['path']) =>
  pathSegments(path).includes('audience_rule');

/** `['body', 'routes', 0, 'path_pattern']` → `routes.0.path_pattern` (an RHF path). */
export const toFormPath = (path: ApiFieldError['path']) =>
  pathSegments(path)
    .filter((s) => s !== 'body')
    .join('.');
