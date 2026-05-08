import type { UseFormReturn } from 'react-hook-form';
import type { TabKey, TabController } from 'src/types/tab-controller.types';

import { useEffect } from 'react';

import { useNotificationConfigContext } from '../modal-context';

export const useTabRegistration = <TFormData extends Record<string, any>>(
  tabKey: TabKey,
  methods: UseFormReturn<TFormData>,
  isDirtyCheck?: (values: TFormData) => boolean
) => {
  const { registerTab, unregisterTab } = useNotificationConfigContext();

  useEffect(() => {
    const controller: TabController = {
      key: tabKey,

      form: methods,

      validate: async () => {
        const valid = await methods.trigger();
        return valid;
      },

      getValues: () => methods.getValues(),

      getId: () => {},

      isDirty: () => {
        if (isDirtyCheck) {
          return isDirtyCheck(methods.getValues());
        }
        return methods.formState.isDirty;
      },

      isEmpty: () => methods.getValues() === methods.formState.defaultValues,

      // submit: methods.handleSubmit,

      resetWithServerData: () => {},

      reset: (values?: unknown) => {
        methods.reset(values as TFormData);
      },
    };

    registerTab(tabKey, controller);

    return () => {
      unregisterTab(tabKey);
    };
  }, [tabKey, methods, registerTab, unregisterTab, isDirtyCheck]);
};
