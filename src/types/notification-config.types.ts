import type { TabKey, TabSubmitResult } from './tab-controller.types';

export type MainNotificationFormData = {
  type: string;
  category: string;
  description: string;
  isActive: boolean;
  priority: 'medium';
  displayInPanel: boolean;
  smsConfigId?: string;
  emailConfigId?: string;
  appPushConfigId?: string;
  webPushConfigId?: string;
};

export type SmsConfigFormData = {
  phoneNumber: string;
  message: string;
};

export type EmailConfigFormData = {
  email: string;
  subject: string;
  body: string;
};

export type AppNotificationFormData = {
  title: string;
  body: string;
  deepLink?: string;
};

export type WebNotificationFormData = {
  title: string;
  body: string;
  icon?: string;
  url?: string;
};

export type TabRuntimeState = {
  dirty: boolean;
  empty: boolean;
  id?: string;
};

export type NotificationModalState = {
  activeTab: TabKey;
  tabs: Record<TabKey, TabRuntimeState>;
  mainSubmitting: boolean;
  submitSummary?: NotificationSubmitSummary;
};

export type NotificationSubmitSummary = {
  success: boolean;
  message: string;
  mainSuccess: boolean;
  tabResults: TabSubmitResult[];
};
