import type { SearchConfig } from 'src/utils/search-detector';

export const usersSearchConfig: SearchConfig<'full_name' | 'national_id' | 'phone_number'> = {
  fields: [
    { type: 'national_id', regex: /^\d{10}$/, apiKey: 'national_id', priority: 1 },
    { type: 'phone', regex: /^09\d{9}$/, apiKey: 'phone_number', priority: 2 },
  ],
  defaultField: 'full_name',
};

export const ordersSearchConfig: SearchConfig<'order_id' | 'tracking_code' | 'customer_name'> = {
  fields: [
    { type: 'number', regex: /^\d+$/, apiKey: 'order_id', priority: 1 },
    { type: 'text', regex: /^TRK\d{8}$/, apiKey: 'tracking_code', priority: 2 },
  ],
  defaultField: 'customer_name',
};
