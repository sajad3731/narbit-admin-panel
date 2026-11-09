import type { RuleCatalogDTO } from '../api/types';

/** A rule-catalog response shaped like spec §3.2 — test data, not app config. */
export const RULE_CATALOG_RESPONSE: RuleCatalogDTO = {
  items: [
    {
      field: 'kyc_level',
      label: 'سطح احراز هویت',
      operators: [
        { value: 'EQ', label: 'EQ' },
        { value: 'NEQ', label: 'NEQ' },
        { value: 'IN', label: 'IN' },
      ],
      value_type: 'ENUM',
      enum_options: [
        { value: 'LEVEL_1', label: 'سطح ۱' },
        { value: 'LEVEL_2', label: 'سطح ۲' },
      ],
      params: [],
    },
    {
      field: 'registered_at',
      label: 'تاریخ ثبت‌نام',
      operators: [
        { value: 'GTE', label: 'GTE' },
        { value: 'LTE', label: 'LTE' },
        { value: 'BETWEEN', label: 'BETWEEN' },
      ],
      value_type: 'DATETIME',
      params: [],
    },
    {
      field: 'has_referrer',
      label: 'دارای معرف',
      operators: [{ value: 'EQ', label: 'EQ' }],
      value_type: 'BOOLEAN',
      params: [],
    },
    {
      field: 'currency_balance',
      label: 'موجودی ارز',
      operators: [
        { value: 'GT', label: 'GT' },
        { value: 'GTE', label: 'GTE' },
        { value: 'LT', label: 'LT' },
        { value: 'LTE', label: 'LTE' },
        { value: 'EQ', label: 'EQ' },
      ],
      value_type: 'DECIMAL',
      params: [
        {
          name: 'currency_type',
          value_type: 'ENUM',
          required: true,
          enum_options: [
            { value: 'USDT', label: 'تتر' },
            { value: 'BTC', label: 'بیت‌کوین' },
          ],
        },
      ],
    },
  ],
};

// ----------------------------------------------------------------------
// Round 2: activity fields, shaped like the backoffice's `RULE_FIELD_CATALOG`
// serialised by AN-13 (§3.3). Only the members the tests use are listed.

const ACTIVITY_OPERATORS = ['EQ', 'NEQ', 'GT', 'GTE', 'LT', 'LTE'].map((value) => ({
  value,
  label: value,
}));

const DATE_FILTER_PARAMS = [
  { name: 'created_from', value_type: 'DATETIME', required: false, multi: false },
  { name: 'created_to', value_type: 'DATETIME', required: false, multi: false },
  {
    name: 'created_within_days',
    value_type: 'INTEGER',
    required: false,
    multi: false,
    min_value: 1,
    max_value: 3650,
  },
];

const metricParam = (...metrics: string[]) => ({
  name: 'metric',
  value_type: 'ENUM',
  required: false,
  multi: false,
  default: 'COUNT',
  enum_options: [
    { value: 'COUNT', label: 'تعداد' },
    { value: 'TOTAL_AMOUNT', label: 'مجموع مبلغ' },
    { value: 'TOTAL_VALUE_TOMAN', label: 'مجموع ارزش (تومان)' },
    { value: 'TOTAL_BASE_AMOUNT', label: 'مجموع مقدار ارز پایه' },
  ].filter((o) => metrics.includes(o.value)),
});

const CURRENCIES = [
  { value: 'USDT', label: 'تتر' },
  { value: 'BTC', label: 'بیت‌کوین' },
  { value: 'ETH', label: 'اتریوم' },
];

export const ACTIVITY_CATALOG_RESPONSE: RuleCatalogDTO = {
  items: [
    {
      field: 'kyc_level',
      label: 'سطح احراز هویت',
      operators: [
        { value: 'EQ', label: 'EQ' },
        { value: 'NEQ', label: 'NEQ' },
        { value: 'IN', label: 'IN' },
      ],
      value_type: 'ENUM',
      enum_options: [
        { value: 'ONE', label: 'سطح یک' },
        { value: 'TWO', label: 'سطح دو' },
      ],
      params: [],
    },
    {
      field: 'crypto_deposit',
      label: 'واریز رمزارز',
      operators: ACTIVITY_OPERATORS,
      value_type: 'DECIMAL',
      params: [
        metricParam('COUNT', 'TOTAL_AMOUNT', 'TOTAL_VALUE_TOMAN'),
        {
          name: 'currency_types',
          value_type: 'ENUM',
          required: false,
          multi: true,
          enum_options: CURRENCIES,
        },
        {
          name: 'status_types',
          value_type: 'ENUM',
          required: false,
          multi: true,
          suggested: ['CREDITED'],
          enum_options: [
            { value: 'PENDING', label: 'در انتظار' },
            { value: 'CREDITED', label: 'واریزشده' },
          ],
        },
        ...DATE_FILTER_PARAMS,
      ],
      single_value_params: { TOTAL_AMOUNT: 'currency_types' },
      date_filter: true,
    },
    {
      field: 'otc_trade',
      label: 'معامله OTC',
      operators: ACTIVITY_OPERATORS,
      value_type: 'DECIMAL',
      params: [
        metricParam('COUNT', 'TOTAL_VALUE_TOMAN', 'TOTAL_BASE_AMOUNT'),
        {
          name: 'markets',
          value_type: 'MARKET',
          required: false,
          multi: true,
          enum_options: CURRENCIES,
        },
        {
          name: 'side_types',
          value_type: 'ENUM',
          required: false,
          multi: true,
          enum_options: [
            { value: 'BUY', label: 'خرید' },
            { value: 'SELL', label: 'فروش' },
          ],
        },
        {
          name: 'status_types',
          value_type: 'ENUM',
          required: false,
          multi: true,
          suggested: ['COMPLETED'],
          enum_options: [
            { value: 'COMPLETED', label: 'تکمیل‌شده' },
            { value: 'FAILED', label: 'ناموفق' },
          ],
        },
        ...DATE_FILTER_PARAMS,
      ],
      single_value_params: { TOTAL_BASE_AMOUNT: 'markets' },
      date_filter: true,
    },
    {
      field: 'campaign_membership',
      label: 'عضویت در کمپین',
      operators: [{ value: 'EQ', label: 'EQ' }],
      value_type: 'BOOLEAN',
      params: [
        { name: 'campaign_uuid', value_type: 'UUID', required: false, multi: false },
        {
          name: 'membership',
          value_type: 'ENUM',
          required: false,
          multi: false,
          default: 'PARTICIPANT',
          enum_options: [
            { value: 'PARTICIPANT', label: 'شرکت‌کننده' },
            { value: 'AUDIENCE', label: 'مخاطب' },
          ],
        },
        {
          name: 'participation_status_types',
          value_type: 'ENUM',
          required: false,
          multi: true,
          only_when: { param: 'membership', value: 'PARTICIPANT' },
          enum_options: [
            { value: 'JOINED', label: 'پیوسته' },
            { value: 'PAID', label: 'پرداخت‌شده' },
          ],
        },
      ],
    },
    {
      field: 'user_event',
      label: 'رویداد کاربر',
      operators: ACTIVITY_OPERATORS,
      value_type: 'DECIMAL',
      params: [
        metricParam('COUNT'),
        {
          name: 'event_types',
          value_type: 'ENUM',
          required: false,
          multi: true,
          enum_options: [{ value: 'LOGIN', label: 'ورود' }],
        },
        ...DATE_FILTER_PARAMS,
      ],
      date_filter: true,
    },
  ],
};

export const CAMPAIGN_UUID = '3f1c2a4e-5b6d-4e7f-8a9b-0c1d2e3f4a5b';
