export type SearchFieldType =
  | 'nationalCode'
  | 'phone'
  | 'email'
  | 'text'
  | 'number'
  | 'bankName'
  | 'accountNumber'
  | 'sheba'
  | 'cardNumber';

export interface SearchFieldConfig<TApiKey extends string = string> {
  type: SearchFieldType;
  regex: RegExp;
  apiKey: TApiKey;
  priority?: number;
}

export interface SearchConfig<TApiKey extends string = string> {
  fields: SearchFieldConfig<TApiKey>[];
  defaultField?: TApiKey; // اختیاری شد
}

/**
 * تشخیص نوع ورودی بر اساس regex
 */
export function detectSearchType<TApiKey extends string>(
  value: string,
  config: SearchConfig<TApiKey>
): { key: TApiKey; value: string } | null {
  if (!value?.trim()) {
    // اگر مقدار خالی بود و defaultField داریم، اون رو برمیگردونیم
    if (config.defaultField) {
      return { key: config.defaultField, value: '' };
    }
    return null; // وگرنه null
  }

  const trimmed = value.trim();

  // مرتب‌سازی بر اساس priority (اگه نداشت، ترتیب تعریف)
  const sorted = [...config.fields].sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999));

  for (const field of sorted) {
    if (field.regex.test(trimmed)) {
      return { key: field.apiKey, value: trimmed };
    }
  }

  // اگر هیچ regex ای match نکرد
  if (config.defaultField) {
    return { key: config.defaultField, value: trimmed };
  }

  return null; // هیچی پیدا نشد
}
