import type { TabKey } from 'src/types/tab-controller.types';
import type { MainNotificationFormData } from 'src/types/notification-config.types';

export type TabSubmitResultWithId = {
  tab: TabKey;
  success: boolean;
  id?: string;
  error?: unknown;
};

export function buildMainPayload(
  mainFormData: MainNotificationFormData,
  tabResults: TabSubmitResultWithId[]
): MainNotificationFormData {
  const payload = { ...mainFormData };

  tabResults.forEach((result) => {
    if (result.success && result.id) {
      // eslint-disable-next-line default-case
      switch (result.tab) {
        case 'sms':
          payload.smsConfigId = result.id;
          break;
        case 'email':
          payload.emailConfigId = result.id;
          break;
        case 'appNotification':
          payload.appNotificationConfigId = result.id;
          break;
        case 'webNotification':
          payload.webNotificationConfigId = result.id;
          break;
      }
    }
  });

  return payload;
}

export function summarizeSubmitResults(
  mainSuccess: boolean,
  tabResults: TabSubmitResultWithId[]
): {
  overallSuccess: boolean;
  message: string;
} {
  const failedTabs = tabResults.filter((r) => !r.success);

  if (mainSuccess && failedTabs.length === 0) {
    return {
      overallSuccess: true,
      message: 'تمام تنظیمات با موفقیت ذخیره شد',
    };
  }

  if (!mainSuccess) {
    return {
      overallSuccess: false,
      message: 'خطا در ذخیره‌سازی اطلاعات اصلی',
    };
  }

  return {
    overallSuccess: false,
    message: `خطا در ذخیره‌سازی ${failedTabs.length} تب`,
  };
}
