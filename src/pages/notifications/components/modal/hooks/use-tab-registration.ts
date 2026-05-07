import type { UseFormReturn } from 'react-hook-form';
import type { TabKey, TabController } from 'src/types/tab-controller.types';

import { useEffect } from 'react';

import { useNotificationConfigContext } from '../modal-context';

export function useTabRegistration<TFormData extends Record<string, any>>(
  tabKey: TabKey,
  methods: UseFormReturn<TFormData>,
  isDirtyCheck?: (values: TFormData) => boolean
) {
  const { registerTab, unregisterTab } = useNotificationConfigContext();

  useEffect(() => {
    const controller: TabController = {
      key: tabKey,

      validate: async () => {
        const valid = await methods.trigger();
        return valid;
      },

      getValues: () => methods.getValues(),

      isDirty: () => {
        if (isDirtyCheck) {
          return isDirtyCheck(methods.getValues());
        }
        return methods.formState.isDirty;
      },

      reset: (values?: unknown) => {
        methods.reset(values as TFormData);
      },
    };

    registerTab(tabKey, controller);

    return () => {
      unregisterTab(tabKey);
    };
  }, [tabKey, methods, registerTab, unregisterTab, isDirtyCheck]);
}
