// Route path patterns (spec §6). Validation mirrors the backend (V-30) exactly —
// no stricter, so the panel never refuses what the API would accept — and the
// matcher mirrors the user panel's runtime rules.

export const ROUTE_PATTERN_MAX_LENGTH = 255;

export type RoutePatternError = 'required' | 'leading-slash' | 'chars' | 'wildcard' | 'too-long';

const ALLOWED_CHARS = /^[a-z0-9\-_/:*]+$/;

export function validateRoutePattern(pattern: string): RoutePatternError | null {
  if (!pattern) return 'required';
  if (pattern.length > ROUTE_PATTERN_MAX_LENGTH) return 'too-long';
  if (!pattern.startsWith('/')) return 'leading-slash';
  if (!ALLOWED_CHARS.test(pattern)) return 'chars';

  // `*` only as the last segment.
  const star = pattern.indexOf('*');
  if (star !== -1 && (star !== pattern.length - 1 || !pattern.endsWith('/*'))) return 'wildcard';

  return null;
}

/** A pattern the preview cannot open as-is — the admin has to name a real page. */
export const needsSamplePath = (pattern: string) => pattern.includes(':') || pattern.includes('*');

const normalizePath = (path: string) => {
  const noQuery = path.split(/[?#]/)[0];
  return noQuery.length > 1 ? noQuery.replace(/\/+$/, '') : noQuery;
};

/**
 * Does a concrete path match the pattern? exact · `:param` = one segment ·
 * trailing `*` = one or more segments below the prefix. Query string and a
 * trailing slash are ignored, as on the user panel.
 */
export function matchesRoutePattern(pattern: string, path: string): boolean {
  const p = normalizePath(pattern).split('/');
  const s = normalizePath(path).split('/');

  for (let i = 0; i < p.length; i += 1) {
    if (p[i] === '*' && i === p.length - 1) return s.length > i && s.slice(i).every(Boolean);
    if (s[i] === undefined) return false;
    if (p[i].startsWith(':')) {
      if (!s[i]) return false;
    } else if (p[i] !== s[i]) {
      return false;
    }
  }
  return p.length === s.length;
}

/** A concrete path the preview can open: absolute, same-origin, no traversal. */
export const isConcretePath = (path: string) =>
  path.startsWith('/') && !path.startsWith('//') && !/[\s\\]/.test(path) && !path.includes('..');
