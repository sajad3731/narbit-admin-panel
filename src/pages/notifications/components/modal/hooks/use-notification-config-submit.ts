import type { TabSubmitResult } from 'src/types/tab-controller.types';
import type { MainNotificationFormData } from 'src/types/notification-config.types';

import { useState } from 'react';

import { buildMainPayload, summarizeSubmitResults } from 'src/utils/notification-submit.utils';

import { useNotificationConfigContext } from '../modal-context';

export function useNotificationConfigSubmit(
  submitMainFn: (data: MainNotificationFormData) => Promise<void>
) {
  const { getAllTabControllers, setMainSubmitting } = useNotificationConfigContext();
  const [summary, setSummary] = useState<{
    overallSuccess: boolean;
    message: string;
  } | null>(null);

  const handleSubmit = async (mainFormData: MainNotificationFormData) => {
    setMainSubmitting(true);
    setSummary(null);

    const controllers = Array.from(getAllTabControllers().values());

    const dirtyControllers = controllers.filter(
      (controller) => controller.isDirty() && !controller.isEmpty()
    );

    const tabResults: TabSubmitResult[] = [];

    try {
      // 1️⃣ submit only dirty tabs
      for (const controller of dirtyControllers) {
        const result = await controller.submit();
        tabResults.push(result);

        if (!result.success) {
          throw new Error(`Tab ${result.tab} failed`);
        }
      }

      // 2️⃣ build main payload with returned ids
      const mainPayload = buildMainPayload(mainFormData, tabResults);

      // 3️⃣ submit main notification
      await submitMainFn(mainPayload);

      const resultSummary = summarizeSubmitResults(true, tabResults);
      setSummary(resultSummary);

      return resultSummary;
    } catch (error) {
      const resultSummary = summarizeSubmitResults(false, tabResults);
      setSummary(resultSummary);
      return resultSummary;
    } finally {
      setMainSubmitting(false);
    }
  };

  return {
    handleSubmit,
    summary,
  };
}
