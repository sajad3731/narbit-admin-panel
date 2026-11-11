export const giftCardKeys = {
  all: ['gift-cards'] as const,
  catalogue: ['gift-cards', 'catalogue'] as const,
  brands: (params?: unknown) => ['gift-cards', 'catalogue', 'brands', params] as const,
  brand: (id?: string) => ['gift-cards', 'catalogue', 'brand', id] as const,
  products: (brandId?: string) => ['gift-cards', 'catalogue', 'products', brandId] as const,
  product: (id?: string) => ['gift-cards', 'catalogue', 'product', id] as const,
  denominations: (productId?: string) =>
    ['gift-cards', 'catalogue', 'denominations', productId] as const,
  queueAll: ['gift-cards', 'queue'] as const,
  queue: (params?: unknown) => ['gift-cards', 'queue', params] as const,
  order: (id?: string) => ['gift-cards', 'order', id] as const,
  reports: (name: string, params?: unknown) => ['gift-cards', 'reports', name, params] as const,
  /** Under `catalogue` on purpose: a product write can add or drop a country. */
  countries: ['gift-cards', 'catalogue', 'countries'] as const,
  brandOptions: ['gift-cards', 'catalogue', 'brand-options'] as const,
  discounts: ['gift-cards', 'discounts'] as const,
  discountCodes: (params?: unknown) => ['gift-cards', 'discounts', 'list', params] as const,
  discountCode: (id?: string) => ['gift-cards', 'discounts', 'code', id] as const,
  discountAudience: (id?: string, params?: unknown) =>
    ['gift-cards', 'discounts', 'audience', id, params] as const,
  /** Under `queue`, so an order command refreshes a code's orders tab as well. */
  discountOrders: (id?: string, params?: unknown) =>
    ['gift-cards', 'queue', 'discount', id, params] as const,
};
