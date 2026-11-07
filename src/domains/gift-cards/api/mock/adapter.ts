import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import type {
  GiftCardOrderDTO,
  MarginRowDTO,
  QueueItemDTO,
  ServiceRequestStatusType,
} from '../types';

import { AxiosError } from 'axios';

import keycloak from '@/lib/keycloak';

import { normaliseCode } from '../../utils/code-rows';
import {
  addSecretCode,
  brands,
  buildOrders,
  denominations,
  events,
  products,
  pushEvent,
  secrets,
  uuid,
} from './seed';

// ----------------------------------------------------------------------
// Dev-only stand-in for /api/v1/admin/card-services, wired in by api/endpoints.ts.
// TODO(backoffice): delete this folder once the real endpoints are on beta.
//
// To exercise the failure paths:
//   • conflict: `__giftCardsMock.touch('M1N2P3Q')` in the console, then act on it
//   • duplicate code: enter `DUPLICATE-0001` in the complete form

type Query = Record<string, string | string[] | undefined>;
type Body = Record<string, any>;
type Handler = (id: string, body: Body, query: Query) => unknown;

const me = () => (keycloak.tokenParsed?.preferred_username as string) ?? 'mock.admin';

const orders: GiftCardOrderDTO[] = buildOrders(me());

(window as any).__giftCardsMock = {
  touch: (orderNumber: string) => {
    const order = orders.find((o) => o.order_number === orderNumber);
    if (order) order.version += 1;
    return order?.version;
  },
};

class MockFailure extends Error {
  constructor(
    public status: number,
    public code: string,
    public messageFa: string,
    public extra: Body = {}
  ) {
    super(code);
  }
}

const notFound = () => new MockFailure(404, 'NOT_FOUND', 'پیدا نشد');

const find = <T>(list: T[], match: (item: T) => boolean) => {
  const item = list.find(match);
  if (!item) throw notFound();
  return item;
};

const asList = (value: string | string[] | undefined) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

const page = <T>(items: T[], query: Query) => {
  const size = Number(query.page_size ?? 25);
  const start = (Number(query.page ?? 1) - 1) * size;
  return { items: items.slice(start, start + size), total_count: items.length };
};

const brandView = (id: string) => brands.find((b) => b.gift_card_brand_uuid === id);

const productView = (product: (typeof products)[number]) => ({
  ...product,
  denomination_count: denominations.filter(
    (d) => d.gift_card_product_uuid === product.gift_card_product_uuid
  ).length,
});

const orderById = (id: string) => find(orders, (o) => o.gift_card_order_uuid === id);

const orderOfCode = (codeId: string) =>
  find(orders, (o) => o.codes.some((c) => c.gift_card_code_uuid === codeId));

const checkVersion = (order: GiftCardOrderDTO, body: Body) => {
  if (body.version !== order.version) {
    throw new MockFailure(409, 'VERSION_CONFLICT', 'این سفارش تغییر کرده است');
  }
};

const assertMine = (order: GiftCardOrderDTO) => {
  if (order.status_type !== 'IN_PROGRESS' || order.assigned_admin !== me()) {
    throw new MockFailure(409, 'NOT_CLAIMED_BY_YOU', 'این سفارش در اختیار شما نیست');
  }
};

/** Live codes across every order, like the partial unique index on `code_hash`. */
const isLiveCode = (code: string) => {
  const target = normaliseCode(code);
  return orders
    .flatMap((o) => o.codes)
    .some(
      (c) =>
        !c.voided_at && normaliseCode(secrets.get(c.gift_card_code_uuid)?.code ?? '') === target
    );
};

const toSecret = (body: Body) => ({
  code: String(body.code),
  pin: body.pin ?? null,
  link: body.link ?? null,
});

const transition = (
  order: GiftCardOrderDTO,
  event_type: Parameters<typeof pushEvent>[1]['event_type'],
  to_status_type: ServiceRequestStatusType,
  extra: Partial<Parameters<typeof pushEvent>[1]> = {}
) => {
  const from_status_type = order.status_type;
  order.status_type = to_status_type;
  order.version += 1;
  pushEvent(order.gift_card_order_uuid, {
    event_type,
    from_status_type,
    to_status_type,
    actor_admin_username: me(),
    ...extra,
  });
  return order;
};

const queueItem = (o: GiftCardOrderDTO): QueueItemDTO => ({
  request_uuid: o.gift_card_order_uuid,
  version: o.version,
  order_number: o.order_number,
  created_at: o.created_at,
  completed_at: o.completed_at,
  user: o.user,
  brand_name: o.brand_name,
  country_code: o.country_code,
  currency_code: o.currency_code,
  face_value: o.face_value,
  quantity: o.quantity,
  total_usdt: o.total_usdt,
  status_type: o.status_type,
  assigned_admin: o.assigned_admin,
});

// ---- routes (paths are relative to /api/v1/admin/card-services) --------

const ID = '([\\w-]+)';

const routes: [string, RegExp, Handler][] = [
  ['POST', /^\/gift-card-brands\/logo$/, () => ({ file_uuid: uuid(), url: '' })],
  [
    'GET',
    /^\/gift-card-brands$/,
    (_id, _body, query) => {
      const search = String(query.search ?? '').toLowerCase();
      const categories = asList(query.category_types);
      const statuses = asList(query.status_types);
      const rows = brands
        .filter(
          (b) =>
            (!search || `${b.name} ${b.name_fa}`.toLowerCase().includes(search)) &&
            (!categories.length || categories.includes(b.category_type)) &&
            (!statuses.length || statuses.includes(b.status_type))
        )
        .sort((x, y) => x.display_position - y.display_position)
        .map((b) => ({
          ...b,
          product_count: products.filter((p) => p.gift_card_brand_uuid === b.gift_card_brand_uuid)
            .length,
        }));
      return page(rows, query);
    },
  ],
  [
    'POST',
    /^\/gift-card-brands$/,
    (_id, body) => {
      const created = {
        ...body,
        gift_card_brand_uuid: uuid(),
        logo_url: null,
        status_type: 'ACTIVE',
        product_count: 0,
      } as (typeof brands)[number];
      brands.push(created);
      return created;
    },
  ],
  [
    'GET',
    new RegExp(`^/gift-card-brands/${ID}$`),
    (id) => {
      const found = brandView(id);
      if (!found) throw notFound();
      return found;
    },
  ],
  [
    'PATCH',
    new RegExp(`^/gift-card-brands/${ID}$`),
    (id, body) =>
      Object.assign(
        find(brands, (b) => b.gift_card_brand_uuid === id),
        body
      ),
  ],
  [
    'DELETE',
    new RegExp(`^/gift-card-brands/${ID}$`),
    (id) => {
      brands.splice(
        brands.findIndex((b) => b.gift_card_brand_uuid === id),
        1
      );
    },
  ],
  [
    'GET',
    new RegExp(`^/gift-card-brands/${ID}/products$`),
    (id) => {
      const rows = products.filter((p) => p.gift_card_brand_uuid === id).map(productView);
      return { items: rows, total_count: rows.length };
    },
  ],
  [
    'POST',
    new RegExp(`^/gift-card-brands/${ID}/products$`),
    (id, body) => {
      const created = {
        ...body,
        gift_card_product_uuid: uuid(),
        gift_card_brand_uuid: id,
        status_type: 'ACTIVE',
        denomination_count: 0,
      } as (typeof products)[number];
      products.push(created);
      return created;
    },
  ],
  [
    'GET',
    new RegExp(`^/gift-card-products/${ID}$`),
    (id) => productView(find(products, (p) => p.gift_card_product_uuid === id)),
  ],
  [
    'PATCH',
    new RegExp(`^/gift-card-products/${ID}$`),
    (id, body) =>
      Object.assign(
        find(products, (p) => p.gift_card_product_uuid === id),
        body
      ),
  ],
  [
    'DELETE',
    new RegExp(`^/gift-card-products/${ID}$`),
    (id) => {
      products.splice(
        products.findIndex((p) => p.gift_card_product_uuid === id),
        1
      );
    },
  ],
  [
    'GET',
    new RegExp(`^/gift-card-products/${ID}/denominations$`),
    (id) => {
      const rows = denominations.filter((d) => d.gift_card_product_uuid === id);
      return { items: rows, total_count: rows.length };
    },
  ],
  [
    'POST',
    new RegExp(`^/gift-card-products/${ID}/denominations$`),
    (id, body) => {
      const created = {
        ...body,
        gift_card_denomination_uuid: uuid(),
        gift_card_product_uuid: id,
        status_type: 'ACTIVE',
      } as (typeof denominations)[number];
      denominations.push(created);
      return created;
    },
  ],
  [
    'PATCH',
    new RegExp(`^/gift-card-denominations/${ID}$`),
    (id, body) => {
      const row = find(denominations, (d) => d.gift_card_denomination_uuid === id);
      // ARAE: a new price is a new row, so the uuid changes.
      if (body.price_usdt && body.price_usdt !== row.price_usdt) {
        row.gift_card_denomination_uuid = uuid();
      }
      return Object.assign(row, body);
    },
  ],
  [
    'DELETE',
    new RegExp(`^/gift-card-denominations/${ID}$`),
    (id) => {
      denominations.splice(
        denominations.findIndex((d) => d.gift_card_denomination_uuid === id),
        1
      );
    },
  ],
  [
    'GET',
    /^\/queue$/,
    (_id, _body, query) => {
      const statuses = asList(query.status_types);
      const from = query.created_at_from ? Date.parse(String(query.created_at_from)) : -Infinity;
      const to = query.created_at_to ? Date.parse(String(query.created_at_to)) : Infinity;
      const rows = orders
        .filter((o) => {
          const created = Date.parse(o.created_at);
          return (
            (!statuses.length || statuses.includes(o.status_type)) &&
            (!query.assigned_admin || o.assigned_admin === query.assigned_admin) &&
            created >= from &&
            created <= to
          );
        })
        .sort((x, y) =>
          query.sort_order === 'DESC'
            ? y.created_at.localeCompare(x.created_at)
            : x.created_at.localeCompare(y.created_at)
        )
        .map(queueItem);
      return { ...page(rows, query), sla_minutes: 60 };
    },
  ],
  ['GET', new RegExp(`^/gift-card-orders/${ID}$`), (id) => orderById(id)],
  [
    'GET',
    new RegExp(`^/gift-card-orders/${ID}/events$`),
    (id) => ({ items: events.get(id) ?? [] }),
  ],
  [
    'POST',
    new RegExp(`^/gift-card-orders/${ID}/claim$`),
    (id, body) => {
      const order = orderById(id);
      if (order.status_type !== 'PENDING') {
        throw new MockFailure(409, 'NOT_CLAIMABLE', 'این سفارش قابل برداشتن نیست');
      }
      checkVersion(order, body);
      order.assigned_admin = me();
      order.claimed_at = new Date().toISOString();
      return transition(order, 'CLAIMED', 'IN_PROGRESS');
    },
  ],
  [
    'POST',
    new RegExp(`^/gift-card-orders/${ID}/release$`),
    (id, body) => {
      const order = orderById(id);
      checkVersion(order, body);
      assertMine(order);
      order.assigned_admin = null;
      order.claimed_at = null;
      return transition(order, 'RELEASED', 'PENDING');
    },
  ],
  [
    'POST',
    new RegExp(`^/gift-card-orders/${ID}/reject$`),
    (id, body) => {
      const order = orderById(id);
      checkVersion(order, body);
      assertMine(order);
      order.reject_reason = body.reject_reason;
      order.refunded_usdt = order.total_usdt;
      order.completed_at = new Date().toISOString();
      return transition(order, 'REJECTED', 'REJECTED', { reason: body.reject_reason });
    },
  ],
  [
    'POST',
    new RegExp(`^/gift-card-orders/${ID}/complete$`),
    (id, body) => {
      const order = orderById(id);
      checkVersion(order, body);
      assertMine(order);

      const rows: Body[] = body.codes;
      if (rows.length > order.quantity) {
        throw new MockFailure(400, 'CODES_EXCEED_QUANTITY', 'تعداد کدها بیشتر از سفارش است');
      }
      const code_indexes = rows.flatMap((row, index) => (isLiveCode(row.code) ? [index] : []));
      if (code_indexes.length) {
        throw new MockFailure(409, 'GIFT_CARD_CODE_DUPLICATE', 'این کد قبلا ثبت شده است', {
          code_indexes,
        });
      }

      const admin = me();
      rows.forEach((row) => addSecretCode(order, toSecret(row), row.expires_at ?? null, admin));

      const delivered = rows.length;
      const partial = delivered < order.quantity;
      const unit = Number(order.unit_price_usdt);
      const settled =
        unit * delivered + Math.ceil(unit * delivered * Number(order.fee_rate) * 100) / 100;

      Object.assign(order, {
        delivered_quantity: delivered,
        settled_usdt: settled.toFixed(2),
        refunded_usdt: (Number(order.total_usdt) - settled).toFixed(2),
        completed_at: new Date().toISOString(),
        cost_usdt: body.cost_usdt ?? null,
        provider_name: body.provider_name ?? null,
        provider_reference: body.provider_reference ?? null,
        admin_note: body.admin_note ?? null,
      });

      return partial
        ? transition(order, 'PARTIALLY_COMPLETED', 'PARTIALLY_COMPLETED', {
            payload: { delivered_quantity: delivered },
          })
        : transition(order, 'COMPLETED', 'COMPLETED', {
            payload: { delivered_quantity: delivered },
          });
    },
  ],
  [
    'POST',
    new RegExp(`^/gift-card-orders/${ID}/codes$`),
    (id, body) => {
      const order = orderById(id);
      checkVersion(order, body);
      if (isLiveCode(body.code)) {
        throw new MockFailure(409, 'GIFT_CARD_CODE_DUPLICATE', 'این کد قبلا ثبت شده است', {
          code_indexes: [0],
        });
      }
      const row = addSecretCode(order, toSecret(body), body.expires_at ?? null, me());
      transition(order, 'CODE_ADDED', order.status_type, {
        payload: { gift_card_code_uuid: row.gift_card_code_uuid },
      });
      return row;
    },
  ],
  [
    'POST',
    new RegExp(`^/gift-card-codes/${ID}/void$`),
    (id, body) => {
      const order = orderOfCode(id);
      checkVersion(order, body);
      const row = find(order.codes, (c) => c.gift_card_code_uuid === id);
      Object.assign(row, {
        voided_at: new Date().toISOString(),
        voided_by_admin: me(),
        void_reason: body.void_reason,
      });
      transition(order, 'CODE_VOIDED', order.status_type, {
        reason: body.void_reason,
        payload: { gift_card_code_uuid: id },
      });
      return row;
    },
  ],
  [
    'POST',
    new RegExp(`^/gift-card-codes/${ID}/reveal$`),
    (id) => {
      const secret = secrets.get(id);
      if (!secret) throw notFound();
      return secret;
    },
  ],
  [
    'GET',
    /^\/reports\/orders-per-day$/,
    () => {
      const days = new Map<string, Partial<Record<ServiceRequestStatusType, number>>>();
      orders.forEach((o) => {
        const date = o.created_at.slice(0, 10);
        const counts = days.get(date) ?? {};
        counts[o.status_type] = (counts[o.status_type] ?? 0) + 1;
        days.set(date, counts);
      });
      return {
        items: [...days.entries()]
          .sort(([x], [y]) => y.localeCompare(x))
          .map(([date, counts]) => ({ date, counts })),
      };
    },
  ],
  [
    'GET',
    /^\/reports\/margin$/,
    () => {
      const rows = new Map<string, MarginRowDTO>();
      orders
        .filter((o) => o.status_type === 'COMPLETED' || o.status_type === 'PARTIALLY_COMPLETED')
        .forEach((o) => {
          const key = `${o.brand_name}-${o.country_code}`;
          const row = rows.get(key) ?? {
            brand_name: o.brand_name,
            country_code: o.country_code,
            order_count: 0,
            revenue_usdt: '0',
            cost_usdt: '0',
            margin_usdt: '0',
            orders_without_cost: 0,
          };
          const revenue = Number(row.revenue_usdt) + Number(o.settled_usdt);
          const cost = Number(row.cost_usdt) + Number(o.cost_usdt ?? 0);
          rows.set(key, {
            ...row,
            order_count: row.order_count + 1,
            revenue_usdt: revenue.toFixed(2),
            cost_usdt: cost.toFixed(2),
            margin_usdt: (revenue - cost).toFixed(2),
            orders_without_cost: row.orders_without_cost + (o.cost_usdt ? 0 : 1),
          });
        });
      return { items: [...rows.values()] };
    },
  ],
  [
    'GET',
    /^\/reports\/queue-age$/,
    () => {
      const open = orders.filter(
        (o) => o.status_type === 'PENDING' || o.status_type === 'IN_PROGRESS'
      );
      const ages = open.map((o) => ({
        status: o.status_type,
        minutes: (Date.now() - Date.parse(o.created_at)) / 60_000,
      }));
      const bucket = (from_minutes: number, to_minutes: number | null) => {
        const inside = ages.filter(
          (a) => a.minutes >= from_minutes && (to_minutes === null || a.minutes < to_minutes)
        );
        return {
          from_minutes,
          to_minutes,
          pending_count: inside.filter((a) => a.status === 'PENDING').length,
          in_progress_count: inside.filter((a) => a.status === 'IN_PROGRESS').length,
        };
      };
      return {
        open_count: open.length,
        oldest_created_at: open.map((o) => o.created_at).sort()[0] ?? null,
        buckets: [bucket(0, 30), bucket(30, 60), bucket(60, 240), bucket(240, null)],
      };
    },
  ],
];

// ----------------------------------------------------------------------

const parseBody = (data: unknown): Body =>
  typeof data === 'string' && data ? JSON.parse(data) : {};

export const mockAdapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 250));

  const method = (config.method ?? 'get').toUpperCase();
  const path = (config.url ?? '').replace('/api/v1/admin/card-services', '');

  const respond = (status: number, data: unknown): AxiosResponse => ({
    status,
    statusText: String(status),
    // A copy, as over the wire: handing out the store's own objects would let the
    // cache and the store share state, and refetches would look like no change.
    data: data === null ? null : structuredClone(data),
    headers: {},
    config,
  });

  try {
    const hit = routes.find(([verb, pattern]) => verb === method && pattern.test(path));
    if (!hit) throw notFound();
    const id = hit[1].exec(path)?.[1] ?? '';
    return respond(200, hit[2](id, parseBody(config.data), config.params ?? {}) ?? null);
  } catch (error) {
    if (!(error instanceof MockFailure)) throw error;

    const response = respond(error.status, {
      error: error.code,
      detail: {
        code: error.code,
        message_fa: error.messageFa,
        message_en: error.code,
        ...error.extra,
      },
    });
    throw new AxiosError(error.code, AxiosError.ERR_BAD_REQUEST, config, null, response);
  }
};
