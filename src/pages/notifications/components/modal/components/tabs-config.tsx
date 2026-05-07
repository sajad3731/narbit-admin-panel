import type { ReactNode } from 'react';
import type { TabType } from 'src/types/tab-controller.types';

import { Mail, Globe, Smartphone, MessageSquare } from 'lucide-react';

import { SmsConfigForm } from '../forms/sms-form';

// فرم‌های موقت برای تب‌های دیگه
const AppNotificationPlaceholder = () => <div>App Notification Form (Coming Soon)</div>;
const WebNotificationPlaceholder = () => <div>Web Notification Form (Coming Soon)</div>;
const EmailConfigForm = () => <div>Web Notification Form (Coming Soon)</div>;

export type TabConfig = {
  key: TabType;
  label: string;
  icon: ReactNode;
  content: ReactNode;
};

type TabsConfigProps = {
  submitFn: (data: any) => Promise<{ id: string }>;
};

export const getTabsConfig = ({ submitFn }: TabsConfigProps): TabConfig[] => [
  {
    key: 'EMAIL',
    label: 'ایمیل',
    icon: <Mail size={18} />,
    content: <EmailConfigForm submitFn={submitFn} />,
  },
  {
    key: 'SMS',
    label: 'پیامک',
    icon: <MessageSquare size={18} />,
    content: <SmsConfigForm submitFn={submitFn} />,
  },
  {
    key: 'APP_PUSH',
    label: 'اعلان اپ',
    icon: <Smartphone size={18} />,
    content: <AppNotificationPlaceholder />,
  },
  {
    key: 'WEB_PUSH',
    label: 'اعلان وب',
    icon: <Globe size={18} />,
    content: <WebNotificationPlaceholder />,
  },
];
