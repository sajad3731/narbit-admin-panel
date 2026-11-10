import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------
// Saving a notification config is one flow that writes up to seven resources:
// the config itself plus each channel the admin touched, and every channel
// picks create-or-update from whether it is already linked. The submit runs
// them through `Promise.allSettled`, so a missing channel permission does not
// abort the save — it lands as a partial write with a warning toast. Listing
// both branches of all six channels here keeps the flow whole: it is offered
// only to a role that can save every part of it.

export const NOTIFICATION_CHANNEL_WRITE_PERMS = [
  PERM.notificationCreateEmailConfig,
  PERM.notificationUpdateEmailConfig,
  PERM.notificationCreateSmsConfig,
  PERM.notificationUpdateSmsConfig,
  PERM.notificationCreateAppPushConfig,
  PERM.notificationUpdateAppPushConfig,
  PERM.notificationCreateWebPushConfig,
  PERM.notificationUpdateWebPushConfig,
  PERM.notificationCreateMattermostConfig,
  PERM.notificationUpdateMattermostConfig,
  PERM.notificationCreateTelegramConfig,
  PERM.notificationUpdateTelegramConfig,
];
