import type { ComponentType } from 'react';

import { lazy } from 'react';

// ----------------------------------------------------------------------
// One reload, per chunk, per window.
//
// A stale chunk after a deploy is fixed by a single full reload; a chunk that
// is genuinely missing is not, and must reach the error boundary instead. The
// two look identical at the `import()` call site, so the only thing separating
// them is whether the same chunk has already been given its reload.
//
// "The same chunk" is the load-bearing part. A single global flag cleared on
// every successful import was enough to loop forever: reloading a deep link
// fails the silent SSO check, the login round trip lands on `/`, the landing
// chunk imports fine and clears the flag, the landing route navigates back to
// the broken route — which is now free to reload again.

const STORAGE_KEY = 'lazy-retry-reloads';

/**
 * How long one chunk counts as "already retried". Comfortably longer than the
 * reload it triggers, SSO round trip included, so the second attempt at a
 * broken chunk throws; short enough that a later deploy gets a retry of its own.
 */
const RETRY_WINDOW_MS = 60_000;

/** Chunk key → the moment its reload was triggered. */
type RetryLog = Record<string, number>;

/**
 * Identifies the chunk behind a factory. The factory body carries the module it
 * imports — `() => import("./campaigns-B1x2.js")` once bundled — so hashing its
 * source gives a key that is stable within a build, distinct for every route,
 * and naturally different after a deploy renames the chunk, which is precisely
 * when a fresh retry is warranted.
 */
const chunkKey = (factory: () => Promise<unknown>) => {
  const source = factory.toString();
  let hash = 5381;

  // djb2, kept in plain arithmetic so it stays inside Number's exact range.
  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 33 + source.charCodeAt(index)) % 4_294_967_296;
  }

  return hash.toString(36);
};

const readLog = (): RetryLog => {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;

    return parsed && typeof parsed === 'object' ? (parsed as RetryLog) : {};
  } catch {
    return {};
  }
};

/** Returns whether the log actually made it to storage. */
const writeLog = (log: RetryLog) => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(log));
    return true;
  } catch {
    return false;
  }
};

const retriedRecently = (key: string) => {
  const at = readLog()[key];

  return typeof at === 'number' && Date.now() - at < RETRY_WINDOW_MS;
};

/**
 * Marks this chunk as retried. Returns `false` when the mark could not be
 * stored — without a mark the next failure could not be told apart from the
 * first, so the caller must not reload.
 */
const markRetry = (key: string) => {
  const now = Date.now();
  const next: RetryLog = { [key]: now };

  // Carry over the marks still inside their window; anything older can no
  // longer block a retry, so dropping it keeps the log from growing per route.
  Object.entries(readLog()).forEach(([otherKey, at]) => {
    if (otherKey !== key && typeof at === 'number' && now - at < RETRY_WINDOW_MS) {
      next[otherKey] = at;
    }
  });

  return writeLog(next);
};

/** Clears one chunk's mark — never anyone else's. */
const clearRetry = (key: string) => {
  const log = readLog();

  if (!(key in log)) return;

  delete log[key];
  writeLog(log);
};

// ----------------------------------------------------------------------

/**
 * Wraps `React.lazy` so a failed dynamic import (a dev-server restart, or a
 * stale chunk after a new deploy) triggers a single full page reload instead of
 * crashing into the error boundary. Each chunk gets at most one reload per
 * minute, and a successful import only ever forgives its own chunk, so a module
 * that will never resolve ends up in the error boundary rather than in a loop.
 *
 * In dev there is no reload at all: a failed import there is a real source
 * error — a bad path, a missing file, a syntax error — and reloading would only
 * swallow the message that says so.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    const key = chunkKey(factory);

    try {
      const component = await factory();

      clearRetry(key);

      return component;
    } catch (error) {
      if (import.meta.env.DEV) throw error;

      if (retriedRecently(key)) throw error;

      if (!markRetry(key)) throw error;

      window.location.reload();

      // Never resolves: React keeps the fallback up while the page reloads.
      return new Promise<{ default: T }>(() => {});
    }
  });
}
