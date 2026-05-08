import type { FieldValues, UseFormReturn } from 'react-hook-form';

export type TabKey = 'SMS' | 'EMAIL' | 'APP_PUSH' | 'WEB_PUSH';

export type TabSubmitResult = {
  tab: TabKey;
  success: boolean;
  id?: string;
  error?: unknown;
};

export interface TabController<TFormData extends FieldValues = any> {
  key: TabKey;
  form: UseFormReturn<TFormData>;
  validate: () => Promise<boolean>;
  getValues: () => TFormData;
  getId: () => string | undefined;
  isDirty: () => boolean;
  isEmpty: () => boolean;
  submit: () => Promise<TabSubmitResult>;
  resetWithServerData: (data: Partial<TFormData>) => void;
  reset: (values?: unknown) => void;
}
