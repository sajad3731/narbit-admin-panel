// In-browser stand-in for the backend: an axios adapter over an in-memory store.
// Writes change the store, so they hold until the page is reloaded.
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

import { PERM } from '@/auth/permissions.generated';
import { DOMAIN } from '@/auth/roles';

import schema from './schema.json';
import { banks, currencies, rejectionTypes } from './configs';
import { fake, int, resolve, uuid, type Node, type Row } from './fake';

type Route = { m: string; p: string; s: Node; re: RegExp };

const ROUTES: Route[] = (schema.routes as unknown as Omit<Route, 're'>[])
  .map((route) => ({ ...route, re: new RegExp(`^${route.p.replace(/:\w+/g, '([^/]+)')}$`) }))
  // A literal segment beats a path parameter: `/kyc/requests/stats` before `/:uuid`.
  .sort((a, b) => a.p.split(':').length - b.p.split(':').length);

const lists = new Map<string, Row[]>();
const objects = new Map<string, any>();
const byId = new Map<string, Row>();

// ----------------------------------------------------------------------

const idOf = (row: Row) => {
  const key = Object.keys(row).find((k) => k.endsWith('_uuid'));
  return key ? row[key] : undefined;
};

const remember = (row: Row) => {
  const id = idOf(row);
  if (id) byId.set(id, row);
  return row;
};

/** The `{ items, total }` family of list responses, or a bare array. */
const listField = (node: Node) => {
  if (node?.a !== undefined) return { field: null, item: node.a };
  const shape = resolve(node);
  const field = ['items', 'files', 'rows'].find((f) => shape?.o?.[f]?.a !== undefined);
  return field ? { field, item: shape.o[field].a } : null;
};

const seedList = (path: string, item: Node, params: string[]) => {
  let rows = lists.get(path);
  if (rows) return rows;

  rows = Array.from({ length: int(18, 42) }, () => fake(item));

  // A list nested under an entity belongs to it: /users/:id/events.
  const parent = byId.get(params[params.length - 1]);
  if (parent) {
    rows = rows.slice(0, int(3, 8));
    const parentKey = Object.keys(parent).find((k) => k.endsWith('_uuid'))!;
    rows.forEach((row) => {
      if (row && parentKey in row) row[parentKey] = parent[parentKey];
    });
  }

  rows.sort((a, b) => String(b?.created_at).localeCompare(String(a?.created_at)));
  rows.forEach((row) => row && typeof row === 'object' && remember(row));
  lists.set(path, rows);
  return rows;
};

const PAGING = new Set(['limit', 'offset', 'skip', 'page', 'page_size', 'sort_by', 'sort_order']);

const matches = (row: Row, key: string, value: unknown) => {
  if (value === undefined || value === null || value === '') return true;
  if (/search|query|^q$/.test(key)) {
    return JSON.stringify(row).toLowerCase().includes(String(value).toLowerCase());
  }
  if (!(key in row)) return true;
  const wanted = Array.isArray(value) ? value : [value];
  return !wanted.length || wanted.some((v) => String(row[key]).includes(String(v)));
};

const listResponse = (route: Route, path: string, params: string[], query: Row) => {
  const info = listField(route.s)!;
  const rows = seedList(path, info.item, params).filter((row) =>
    Object.entries(query).every(([key, value]) => PAGING.has(key) || matches(row, key, value))
  );

  const size = Number(query.limit ?? query.page_size ?? rows.length);
  const start = Number(query.offset ?? query.skip ?? ((Number(query.page) || 1) - 1) * size);
  const page = rows.slice(start, start + size);

  if (!info.field) return page;

  const base = fake(route.s) as Row;
  base[info.field] = page;
  ['total', 'total_count'].forEach((key) => {
    if (key in base) base[key] = rows.length;
  });
  if ('page' in base) base.page = Number(query.page) || 1;
  if ('page_size' in base) base.page_size = size;
  return base;
};

/** The single entity at `id`, filled out to the detail shape and kept. */
const entity = (node: Node, id: string, params: string[]) => {
  const shape = resolve(node);
  const row = byId.get(id) ?? {};
  const full = fake(node) as Row;
  Object.keys(full ?? {}).forEach((key) => {
    if (!(key in row)) row[key] = full[key];
  });
  const idKey = Object.keys(shape?.o ?? {}).find((k) => k.endsWith('_uuid'));
  if (idKey && !byId.has(id)) row[idKey] = id;
  byId.set(params[params.length - 1], row);
  return row;
};

// ----------------------------------------------------------------------

const VERBS: Record<string, string[]> = {
  approve: ['APPROVED', 'COMPLETED', 'SUCCESSFUL'],
  reject: ['REJECTED', 'FAILED'],
  cancel: ['CANCELLED', 'CANCELED'],
  activate: ['ACTIVE'],
  deactivate: ['INACTIVE', 'INACTIVATED_BY_ADMIN'],
  publish: ['PUBLISHED', 'ACTIVE'],
  pause: ['PAUSED'],
  resume: ['SCHEDULED', 'SENDING', 'ACTIVE'],
  launch: ['LAUNCHING', 'SCHEDULED'],
  claim: ['CLAIMED', 'IN_PROGRESS'],
  release: ['PENDING', 'QUEUED'],
  complete: ['COMPLETED', 'SUCCESSFUL'],
  'complete-manual': ['COMPLETED', 'SUCCESSFUL'],
  'manual-complete': ['COMPLETED', 'SUCCESSFUL'],
  ignore: ['IGNORED'],
  assign: ['ASSIGNED'],
  refund: ['REFUNDED'],
};

const applyVerb = (row: Row, verb: string) => {
  const key = ['status_type', 'status'].find((k) => k in row);
  const next = VERBS[verb]?.[0];
  if (key && next) row[key] = next;
  if (verb === 'publish') row.is_published = true;
  if (verb === 'restore') row.is_deleted = false;
  if (verb === 'toggle') row.is_active = !row.is_active;
};

const bodyOf = (config: InternalAxiosRequestConfig): Row => {
  const { data } = config;
  if (data instanceof FormData) {
    return Object.fromEntries([...data].filter(([, v]) => typeof v === 'string'));
  }
  if (typeof data !== 'string') return data ?? {};
  try {
    return JSON.parse(data) ?? {};
  } catch {
    return {};
  }
};

const assign = (row: Row, body: Row) => {
  Object.entries(body).forEach(([key, value]) => {
    if (value !== undefined) row[key] = value;
  });
  if ('updated_at' in row) row.updated_at = new Date().toISOString();
};

const write = (route: Route, method: string, path: string, params: string[], body: Row) => {
  const segments = path.split('/');
  const last = segments[segments.length - 1];
  const targetId = [...params].reverse().find((p) => byId.has(p));
  const target = targetId ? byId.get(targetId) : undefined;

  if (method === 'DELETE') {
    const id = params[params.length - 1];
    lists.forEach((rows, key) =>
      lists.set(
        key,
        rows.filter((row) => !row || idOf(row) !== id)
      )
    );
    byId.delete(id);
    return route.s ? fake(route.s) : null;
  }

  // Create: POST on a collection that has a matching list endpoint.
  const collection = ROUTES.find((r) => r.m === 'GET' && r.re.test(path));
  const info = collection && listField(collection.s);
  if (method === 'POST' && info) {
    const row = fake(info.item) as Row;
    assign(row, body);
    const idKey = Object.keys(row).find((k) => k.endsWith('_uuid'));
    if (idKey) row[idKey] = uuid();
    if ('created_at' in row) row.created_at = new Date().toISOString();
    seedList(path, info.item, params).unshift(remember(row));
    return { ...(fake(route.s) ?? {}), ...row };
  }

  if (target) {
    assign(target, body);
    if (params[params.length - 1] !== last) applyVerb(target, last);
  } else if (objects.has(path)) {
    assign(objects.get(path), body);
  }

  const response = route.s ? fake(route.s) : { success: true };
  if (target && response && typeof response === 'object' && !Array.isArray(response)) {
    Object.keys(response).forEach((key) => {
      if (key in target) response[key] = target[key];
    });
  }
  return response;
};

// ----------------------------------------------------------------------

const ALL_ROLES = [...Object.values(DOMAIN), ...Object.values(PERM)];

const FIXED: Record<string, unknown> = {
  '/api/v1/admin/me/permissions': { username: 'demo.admin', roles: ALL_ROLES },
  '/api/v1/admin/configs/currencies': currencies,
  '/api/v1/admin/configs/bank-accounts': banks,
  '/api/v1/admin/configs/kyc-rejection-national-card-types': rejectionTypes,
  '/api/v1/admin/configs/kyc-rejection-consent-document-types': rejectionTypes,
};

const handle = (method: string, path: string, query: Row, body: Row) => {
  if (method === 'GET' && path in FIXED) return FIXED[path];

  const route = ROUTES.find((r) => r.m === method && r.re.test(path));
  if (!route) return undefined;
  const params = path.match(route.re)!.slice(1);

  if (method !== 'GET') return write(route, method, path, params, body);
  if (route.s === 'blob' || path.endsWith('.csv') || path.endsWith('/export')) {
    return new Blob(['id,note\n1,demo export\n'], { type: 'text/csv' });
  }

  const isDetail = route.p.split('/').pop()!.startsWith(':');
  if (!isDetail && listField(route.s)) return listResponse(route, path, params, query);
  if (isDetail && !listField(route.s)) return entity(route.s, params[params.length - 1], params);

  if (!objects.has(path)) {
    const value = route.s ? fake(route.s) : [];
    const owner = byId.get(params[params.length - 1]);
    if (owner && value && !Array.isArray(value)) {
      Object.keys(value).forEach((key) => {
        if (key in owner) value[key] = owner[key];
      });
    }
    objects.set(path, value);
  }
  return objects.get(path);
};

// ----------------------------------------------------------------------

export const demoAdapter: AxiosAdapter = async (config) => {
  const url = new URL(config.url ?? '', window.location.origin);
  const query = { ...Object.fromEntries(url.searchParams), ...(config.params ?? {}) };
  const method = (config.method ?? 'get').toUpperCase();

  await new Promise((done) => {
    setTimeout(done, 200);
  });

  const result = handle(method, url.pathname.replace(/\/$/, ''), query, bodyOf(config));
  const response: AxiosResponse = {
    data: result instanceof Blob || result === null ? result : structuredClone(result ?? {}),
    status: result === undefined ? 404 : 200,
    statusText: result === undefined ? 'Not Found' : 'OK',
    headers: {},
    config,
  };

  if (result === undefined) {
    console.warn(`[demo] no mock for ${method} ${url.pathname}`);
    throw Object.assign(new Error('Not mocked'), { config, response, isAxiosError: true });
  }
  return response;
};
