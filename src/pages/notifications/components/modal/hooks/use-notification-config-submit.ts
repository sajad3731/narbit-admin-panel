import type { UseFormReturn } from 'react-hook-form';
import type { MainNotificationFormData } from 'src/types/notification-config.types';

import { buildMainPayload, summarizeSubmitResults } from 'src/utils/notification-submit.utils';

import { useNotificationConfigContext } from '../modal-context';

type Props = {
  mainForm: UseFormReturn<MainNotificationFormData>;
  submitMainFn: (data: MainNotificationFormData) => Promise<void>;
};

export function useNotificationConfigSubmit({ mainForm, submitMainFn }: Props) {
  const { getAllTabControllers, setMainSubmitting, setSubmitSummary } =
    useNotificationConfigContext();

  const submit = async () => {
    setMainSubmitting(true);

    try {
      const controllers = getAllTabControllers();

      const activeTabs = controllers.filter((c) => c.isDirty() && !c.isEmpty());

      const tabResults = await Promise.all(activeTabs.map((c) => c.submit()));

      const mainValues = mainForm.getValues();
      const payload = buildMainPayload(mainValues, tabResults);

      let mainSuccess = false;

      try {
        await submitMainFn(payload);
        mainSuccess = true;
      } catch {
        mainSuccess = false;
      }

      const summary = summarizeSubmitResults(mainSuccess, tabResults);

      setSubmitSummary(summary);

      return summary;
    } finally {
      setMainSubmitting(false);
    }
  };

  return { submit };
}
