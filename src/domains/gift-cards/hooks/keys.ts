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
};
