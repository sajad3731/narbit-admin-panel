export type TabKey = 'sms' | 'email' | 'appNotification' | 'webNotification';

export type MainNotificationFormData = {
  title: string;
  description?: string;
  isActive: boolean;
  priority: 'low' | 'medium' | 'high';
  smsConfigId?: string;
  emailConfigId?: string;
  appNotificationConfigId?: string;
  webNotificationConfigId?: string;
};

export type SmsConfigFormData = {
  phoneNumber: string;
  message: string;
  senderId?: string;
};

export type EmailConfigFormData = {
  recipientEmail: string;
  subject: string;
  body: string;
  ccEmails?: string[];
};

export type AppNotificationFormData = {
  title: string;
  body: string;
  deepLink?: string;
  imageUrl?: string;
};

export type WebNotificationFormData = {
  title: string;
  body: string;
  icon?: string;
  actionUrl?: string;
};

export type TabRuntimeState = {
  touched: boolean;
  dirty: boolean;
  valid: boolean;
  submitting: boolean;
};

export type NotificationModalState = {
  activeTab: TabKey;
  tabs: Record<TabKey, TabRuntimeState>;
  mainSubmitting: boolean;
  submitSummary?: NotificationSubmitSummary;
};

export type NotificationSubmitSummary = {
  mainSuccess: boolean;
  tabResults: Array<{
    tab: TabKey;
    success: boolean;
    error?: string;
  }>;
  overallSuccess: boolean;
  message: string;
};
