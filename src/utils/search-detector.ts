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
  // TODO: need to convert to optional
  defaultField: TApiKey;
}

/**
 * تشخیص نوع ورودی بر اساس regex
 */
export function detectSearchType<TApiKey extends string>(
  value: string,
  config: SearchConfig<TApiKey>
): { key: TApiKey; value: string } {
  if (!value?.trim()) {
    return { key: config.defaultField, value: '' };
  }

  const trimmed = value.trim();

  // مرتب‌سازی بر اساس priority (اگه نداشت، ترتیب تعریف)
  const sorted = [...config.fields].sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999));

  for (const field of sorted) {
    if (field.regex.test(trimmed)) {
      return { key: field.apiKey, value: trimmed };
    }
  }

  return { key: config.defaultField, value: trimmed };
}
