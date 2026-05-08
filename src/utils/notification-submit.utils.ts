import type { TabSubmitResult } from 'src/types/tab-controller.types';
import type { MainNotificationFormData } from 'src/types/notification-config.types';

export function buildMainPayload(
  mainForm: MainNotificationFormData,
  tabResults: TabSubmitResult[]
): MainNotificationFormData {
  const payload: MainNotificationFormData = { ...mainForm };

  tabResults.forEach((r) => {
    if (!r.success || !r.id) return;

    // eslint-disable-next-line default-case
    switch (r.tab) {
      case 'SMS':
        payload.smsConfigId = r.id;
        break;

      case 'EMAIL':
        payload.emailConfigId = r.id;
        break;

      case 'APP_PUSH':
        payload.appPushConfigId = r.id;
        break;

      case 'WEB_PUSH':
        payload.webPushConfigId = r.id;
        break;
    }
  });

  return payload;
}

export function summarizeSubmitResults(mainSuccess: boolean, tabResults: TabSubmitResult[]) {
  const tabFailures = tabResults.filter((t) => !t.success);

  if (!mainSuccess) {
    return {
      success: false,
      message: 'Main notification creation failed',
      mainSuccess,
      tabResults,
    };
  }

  if (tabFailures.length > 0) {
    return {
      success: false,
      message: 'Some channel configurations failed',
      mainSuccess,
      tabResults,
    };
  }

  return {
    success: true,
    message: 'Notification configuration saved successfully',
    mainSuccess,
    tabResults,
  };
}
