import type {
  GiftCardBrandDTO,
  GiftCardDenominationDTO,
  GiftCardOrderDTO,
  GiftCardProductDTO,
  OrderUserDTO,
  ServiceRequestEventDTO,
} from '../types';

// ----------------------------------------------------------------------
// Fixtures for the dev-only mock. All values are invented. Nothing here is written
// to storage: state lives in module memory and resets on reload.

export interface StoredSecret {
  code: string;
  pin: string | null;
  link: string | null;
}

export const uuid = () => crypto.randomUUID();

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

// ---- catalogue --------------------------------------------------------

const brand = (
  name: string,
  name_fa: string,
  category_type: GiftCardBrandDTO['category_type'],
  display_position: number,
  extra: Partial<GiftCardBrandDTO> = {}
): GiftCardBrandDTO => ({
  gift_card_brand_uuid: uuid(),
  name,
  name_fa,
  category_type,
  logo_file_uuid: null,
  logo_url: null,
  redemption_instructions_fa: `کد را در بخش شارژ حساب ${name_fa} وارد کنید.`,
  display_position,
  is_bestseller: false,
  status_type: 'ACTIVE',
  product_count: 0,
  ...extra,
});

export const brands: GiftCardBrandDTO[] = [
  brand('Apple', 'اپل', 'APPS', 1, { is_bestseller: true }),
  brand('Google Play', 'گوگل پلی', 'APPS', 2, { is_bestseller: true }),
  brand('PlayStation', 'پلی‌استیشن', 'GAMES', 3),
  brand('Steam', 'استیم', 'GAMES', 4),
  brand('Netflix', 'نتفلیکس', 'ENTERTAINMENT', 5),
  brand('Amazon', 'آمازون', 'SHOPPING', 6, { status_type: 'INACTIVE' }),
];

const product = (
  owner: GiftCardBrandDTO,
  country_code: string,
  currency_code: string,
  region_warning_fa: string | null = null
): GiftCardProductDTO => ({
  gift_card_product_uuid: uuid(),
  gift_card_brand_uuid: owner.gift_card_brand_uuid,
  country_code,
  currency_code,
  region_warning_fa,
  fee_rate: '0.025',
  display_position: 1,
  status_type: 'ACTIVE',
  denomination_count: 0,
});

export const products: GiftCardProductDTO[] = brands.flatMap((owner) => [
  product(owner, 'US', 'USD'),
  product(owner, 'AE', 'AED', `فقط با حساب ${owner.name_fa} امارات کار می‌کند.`),
]);

export const denominations: GiftCardDenominationDTO[] = products.flatMap((owner) =>
  [10, 25, 50].map((face, index) => ({
    gift_card_denomination_uuid: uuid(),
    gift_card_product_uuid: owner.gift_card_product_uuid,
    face_value: String(face),
    price_usdt: (face * (owner.currency_code === 'USD' ? 1.02 : 0.28)).toFixed(2),
    max_quantity_per_order: 10,
    display_position: index + 1,
    status_type: 'ACTIVE' as const,
  }))
);

// ---- orders -----------------------------------------------------------

const users: OrderUserDTO[] = [
  {
    user_uuid: uuid(),
    first_name: 'نگار',
    last_name: 'احمدی',
    phone_number: '09120000001',
    kyc_level_type: 'TWO',
  },
  {
    user_uuid: uuid(),
    first_name: 'سینا',
    last_name: 'موسوی',
    phone_number: '09120000002',
    kyc_level_type: 'VIP',
  },
  {
    user_uuid: uuid(),
    first_name: 'پارسا',
    last_name: 'کریمی',
    phone_number: '09120000003',
    kyc_level_type: 'LEGAL',
  },
];

export const secrets = new Map<string, StoredSecret>();

export const events = new Map<string, ServiceRequestEventDTO[]>();

export const pushEvent = (
  orderId: string,
  event: Pick<ServiceRequestEventDTO, 'event_type' | 'to_status_type'> &
    Partial<ServiceRequestEventDTO>
) => {
  const list = events.get(orderId) ?? [];
  list.push({
    service_request_event_uuid: uuid(),
    from_status_type: null,
    actor_type: 'ADMIN',
    actor_admin_username: null,
    reason: null,
    payload: null,
    created_at: new Date().toISOString(),
    ...event,
  });
  events.set(orderId, list);
};

const fee = (price: number) => Math.ceil(price * 0.025 * 100) / 100;

const order = (
  number: string,
  ageMinutes: number,
  quantity: number,
  owner: OrderUserDTO,
  brandName: string,
  extra: Partial<GiftCardOrderDTO> = {}
): GiftCardOrderDTO => {
  const unit = 25.5;
  const feeUsdt = fee(unit * quantity);
  const created_at = minutesAgo(ageMinutes);
  const gift_card_order_uuid = uuid();

  pushEvent(gift_card_order_uuid, {
    event_type: 'CREATED',
    to_status_type: 'PENDING',
    actor_type: 'USER',
    created_at,
  });

  return {
    gift_card_order_uuid,
    order_number: number,
    version: 1,
    user: owner,
    brand_name: brandName,
    country_code: 'US',
    currency_code: 'USD',
    face_value: '25',
    quantity,
    unit_price_usdt: unit.toFixed(2),
    fee_rate: '0.025',
    fee_usdt: feeUsdt.toFixed(2),
    total_usdt: (unit * quantity + feeUsdt).toFixed(2),
    delivered_quantity: 0,
    settled_usdt: null,
    refunded_usdt: null,
    status_type: 'PENDING',
    assigned_admin: null,
    claimed_at: null,
    completed_at: null,
    reject_reason: null,
    cost_usdt: null,
    provider_name: null,
    provider_reference: null,
    admin_note: null,
    created_at,
    codes: [],
    ...extra,
  };
};

export const addSecretCode = (
  owner: GiftCardOrderDTO,
  secret: StoredSecret,
  expires_at: string | null,
  admin: string
) => {
  const gift_card_code_uuid = uuid();
  secrets.set(gift_card_code_uuid, secret);
  const row = {
    gift_card_code_uuid,
    code_last4: secret.code.slice(-4),
    has_pin: Boolean(secret.pin),
    has_link: Boolean(secret.link),
    expires_at,
    entered_by_admin: admin,
    created_at: new Date().toISOString(),
    voided_at: null,
    voided_by_admin: null,
    void_reason: null,
  };
  owner.codes.push(row);
  return row;
};

export const buildOrders = (me: string) => {
  const [a, b, c] = users;

  const claimed = (o: GiftCardOrderDTO, admin: string, minutes: number) => {
    o.status_type = 'IN_PROGRESS';
    o.assigned_admin = admin;
    o.claimed_at = minutesAgo(minutes);
    o.version = 2;
    pushEvent(o.gift_card_order_uuid, {
      event_type: 'CLAIMED',
      from_status_type: 'PENDING',
      to_status_type: 'IN_PROGRESS',
      actor_admin_username: admin,
      created_at: o.claimed_at,
    });
    return o;
  };

  const finished = claimed(order('A1B2C3D', 300, 2, b, 'Steam'), 'operator.two', 280);
  addSecretCode(
    finished,
    { code: 'DUPLICATE-0001', pin: '4321', link: null },
    null,
    'operator.two'
  );
  addSecretCode(finished, { code: 'STEAM-AAAA-1234', pin: null, link: null }, null, 'operator.two');
  Object.assign(finished, {
    status_type: 'COMPLETED',
    delivered_quantity: 2,
    settled_usdt: finished.total_usdt,
    refunded_usdt: '0.00',
    completed_at: minutesAgo(270),
    cost_usdt: '49.00',
    provider_name: 'Mock provider',
    version: 3,
  });
  pushEvent(finished.gift_card_order_uuid, {
    event_type: 'COMPLETED',
    from_status_type: 'IN_PROGRESS',
    to_status_type: 'COMPLETED',
    actor_admin_username: 'operator.two',
    payload: { delivered_quantity: 2 },
    created_at: finished.completed_at!,
  });

  const partial = claimed(order('P7Q8R9S', 500, 3, a, 'Netflix'), me, 480);
  addSecretCode(partial, { code: 'NFLX-BBBB-5678', pin: null, link: null }, null, me);
  addSecretCode(partial, { code: 'NFLX-CCCC-9012', pin: null, link: null }, null, me);
  Object.assign(partial, {
    status_type: 'PARTIALLY_COMPLETED',
    delivered_quantity: 2,
    settled_usdt: '52.28',
    refunded_usdt: '26.14',
    completed_at: minutesAgo(470),
    version: 3,
  });
  pushEvent(partial.gift_card_order_uuid, {
    event_type: 'PARTIALLY_COMPLETED',
    from_status_type: 'IN_PROGRESS',
    to_status_type: 'PARTIALLY_COMPLETED',
    actor_admin_username: me,
    payload: { delivered_quantity: 2 },
    created_at: partial.completed_at!,
  });

  const rejected = claimed(order('X4Y5Z6W', 900, 1, c, 'Amazon'), 'operator.two', 880);
  Object.assign(rejected, {
    status_type: 'REJECTED',
    reject_reason: 'این کارت در حال حاضر موجود نیست.',
    refunded_usdt: rejected.total_usdt,
    completed_at: minutesAgo(870),
    version: 3,
  });
  pushEvent(rejected.gift_card_order_uuid, {
    event_type: 'REJECTED',
    from_status_type: 'IN_PROGRESS',
    to_status_type: 'REJECTED',
    actor_admin_username: 'operator.two',
    reason: rejected.reject_reason,
    created_at: rejected.completed_at!,
  });

  return [
    order('K1L2M3N', 95, 1, a, 'Apple'),
    order('D4E5F6G', 50, 3, b, 'Google Play'),
    order('H7J8K9L', 8, 2, c, 'PlayStation'),
    claimed(order('M1N2P3Q', 40, 3, a, 'Apple'), me, 12),
    claimed(order('R4S5T6U', 70, 1, b, 'Steam'), 'operator.two', 30),
    finished,
    partial,
    rejected,
    order('V7W8X9Y', 1500, 1, c, 'Netflix', { status_type: 'CANCELED', version: 2 }),
  ];
};
