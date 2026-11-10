import type { ReactNode } from 'react';
import type { UseFormReturn } from 'react-hook-form';

// ----------------------------------------------------------------------------- //
// A single notification channel (email / sms / app-push / web-push / mattermost /
// telegram)
// bundled as a self-contained unit: its form, the tab content to render, the
// create/update mutations and the metadata the modal needs to link it back to
// the parent config. Each `useXxxChannel` hook returns one of these.
// ----------------------------------------------------------------------------- //

export type ChannelConfigIdField =
  'smsId' | 'emailId' | 'appPushId' | 'webPushId' | 'mattermostId' | 'telegramId';

export type ChannelConfigUuidKey =
  | 'sms_config_uuid'
  | 'email_config_uuid'
  | 'app_push_config_uuid'
  | 'web_push_config_uuid'
  | 'mattermost_config_uuid'
  | 'telegram_config_uuid';

export type NotificationChannel = {
  /** Tab identifier, e.g. `EMAIL`. */
  key: string;
  /** Translation key for the tab label, e.g. `email`. */
  label: string;
  form: UseFormReturn<any>;
  /** Pristine values used to clear the form on close. */
  defaultValues: Record<string, unknown>;
  /** The tab's form element. */
  node: ReactNode;
  isLoading: boolean;
  create: (data: any) => Promise<any>;
  update: (data: any) => Promise<any>;
  /** Field on the create/update response holding the new config uuid. */
  uuidKey: ChannelConfigUuidKey;
  /** Field on the parent config that links to this channel. */
  configIdField: ChannelConfigIdField;
  /** Whether the current values are enough to create a brand-new config. */
  canCreate: (values: any) => boolean;
};
