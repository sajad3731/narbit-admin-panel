import type { ReactNode } from 'react';
import type { TabKey } from 'src/types/tab-controller.types';

import { SmsConfigForm } from '../forms/sms-form';

// فرم‌های موقت برای تب‌های دیگه
const AppPushPlaceholder = () => <div>App Notification Form (Coming Soon)</div>;
const WebPushPlaceholder = () => <div>Web Notification Form (Coming Soon)</div>;
const EmailFormPlaceholder = () => <div>Web Notification Form (Coming Soon)</div>;

export type TabConfig = {
  key: TabKey;
  label: string;
  content: ReactNode;
};

type TabsConfigProps = {
  submitFn: (data: any) => Promise<{ id: string }>;
};

export const getTabsConfig = ({ submitFn }: TabsConfigProps): TabConfig[] => [
  {
    key: 'EMAIL',
    label: 'ایمیل',
    content: <EmailFormPlaceholder />,
  },
  {
    key: 'SMS',
    label: 'پیامک',
    content: <SmsConfigForm submitFn={submitFn} />,
  },
  {
    key: 'APP_PUSH',
    label: 'اعلان اپ',
    content: <AppPushPlaceholder />,
  },
  {
    key: 'WEB_PUSH',
    label: 'اعلان وب',
    content: <WebPushPlaceholder />,
  },
];
