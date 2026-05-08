import type { FieldValues, UseFormReturn } from 'react-hook-form';
import type { TabKey, TabController, TabSubmitResult } from 'src/types/tab-controller.types';

import { useEffect } from 'react';

import { useNotificationConfigContext } from '../modal-context';

type Options<T extends FieldValues> = {
  tabKey: TabKey;
  form: UseFormReturn<T>;
  submitFn: (data: T) => Promise<{ id: string }>;
  isEmptyFn?: (data: T) => boolean;
};

export function useTabRegistration<T extends FieldValues>({
  tabKey,
  form,
  submitFn,
  isEmptyFn,
}: Options<T>) {
  const { registerTab, unregisterTab } = useNotificationConfigContext();

  useEffect(() => {
    const controller: TabController<T> = {
      key: tabKey,
      form,

      validate: async () => form.trigger(),

      getValues: () => form.getValues(),

      getId: () => {
        const values: any = form.getValues();
        return values?.id;
      },

      isDirty: () => form.formState.isDirty,

      isEmpty: () => {
        const values = form.getValues();
        if (isEmptyFn) return isEmptyFn(values);
        return Object.values(values ?? {}).every((v) => !v);
      },

      resetWithServerData: (data) => {
        form.reset(data as any);
      },

      reset: () => form.reset(),

      submit: async (): Promise<TabSubmitResult> => {
        try {
          const valid = await form.trigger();
          if (!valid) {
            return { tab: tabKey, success: false };
          }

          const values = form.getValues();
          const result = await submitFn(values);

          return {
            tab: tabKey,
            success: true,
            id: result?.id,
          };
        } catch (error) {
          return {
            tab: tabKey,
            success: false,
            error,
          };
        }
      },
    };

    registerTab(tabKey, controller);

    return () => {
      unregisterTab(tabKey);
    };
  }, [form, tabKey]);
}
