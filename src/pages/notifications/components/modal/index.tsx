import type { DialogProps } from '@mui/material';
import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';
import type {
  SmsFormValues,
  EmailFormValues,
  AppPushFormValues,
  WebPushFormValues,
  NotificationConfigFormValues,
} from './schema';

import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { type FC, useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Tab,
  Tabs,
  Stack,
  Dialog,
  Button,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useUpdateNotificationConfigs } from 'src/domains/notification-configs/hooks/useUpdateNotificationConfigs';
import { useCreateNotificationConfigsSms } from 'src/domains/notification-configs/sms/hooks/useCreateNotificationConfigsSms';
import { useUpdateNotificationConfigsSms } from 'src/domains/notification-configs/sms/hooks/useUpdateNotificationConfigsSms';
import { useCreateNotificationConfigsEmail } from 'src/domains/notification-configs/email/hooks/useCreateNotificationConfigsEmail';
import { useUpdateNotificationConfigsEmail } from 'src/domains/notification-configs/email/hooks/useUpdateNotificationConfigsEmail';
import { useUpdateNotificationConfigsAppPush } from 'src/domains/notification-configs/app-push/hooks/useUpdateNotificationConfigsAppPush';
import { useCreateNotificationConfigsAppPush } from 'src/domains/notification-configs/app-push/hooks/useCreateNotificationConfigsAppPush';
import { useUpdateNotificationConfigsWebPush } from 'src/domains/notification-configs/web-push/hooks/useUpdateNotificationConfigsWebPush';
import { useCreateNotificationConfigsWebPush } from 'src/domains/notification-configs/web-push/hooks/useCreateNotificationConfigsWebPush';

import { Form } from 'src/components/hook-form/form-provider';

import { SmsConfigForm } from './forms/sms-form';
import { TabPanel } from './components/tab-panel';
import { MainNotificationForm } from './forms/main-form';
import {
  getSmsFormSchema,
  smsDefaultValues,
  emailDefaultValues,
  getEmailFormSchema,
  getAppPushFormSchema,
  appPushDefaultValues,
  webPushDefaultValues,
  getWebPushFormSchema,
  getNotificationConfigFormSchema,
  notificationConfigDefaultValues,
} from './schema';

export type NotificationConfigsModalProps = DialogProps & {
  notificationConfig: MappedSearchNotificationConfigs | null;
};

export const NotificationConfigsModal: FC<NotificationConfigsModalProps> = ({
  notificationConfig,
  ...dialogProps
}) => {
  const [selectedTab, setSelectedTab] = useState<string>('EMAIL');
  const { t } = useTranslate();

  // ========================= FORMS ========================= //
  const notifConfigForm = useForm<NotificationConfigFormValues>({
    resolver: zodResolver(getNotificationConfigFormSchema(t)),
    defaultValues: notificationConfigDefaultValues,
    mode: 'onChange',
  });

  const smsForm = useForm<SmsFormValues>({
    resolver: zodResolver(getSmsFormSchema(t)),
    defaultValues: smsDefaultValues,
    mode: 'onChange',
  });

  const emailForm = useForm<EmailFormValues>({
    resolver: zodResolver(getEmailFormSchema(t)),
    defaultValues: emailDefaultValues,
    mode: 'onChange',
  });

  const appPushForm = useForm<AppPushFormValues>({
    resolver: zodResolver(getAppPushFormSchema(t)),
    defaultValues: appPushDefaultValues,
    mode: 'onChange',
  });

  const webPushForm = useForm<WebPushFormValues>({
    resolver: zodResolver(getWebPushFormSchema(t)),
    defaultValues: webPushDefaultValues,
    mode: 'onChange',
  });

  // ========================= FILL FORMS ========================= //
  useEffect(() => {
    if (!notificationConfig) return;
    notifConfigForm.setValue('shouldPersist', notificationConfig.shouldPersist);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationConfig]);

  // ========================= APIs ========================= //
  const { mutateAsync: updateNotifConfigFn } = useUpdateNotificationConfigs();

  const { mutateAsync: createSmsConfigFn } = useCreateNotificationConfigsSms();
  const { mutateAsync: updateSmsConfigFn } = useUpdateNotificationConfigsSms();

  const { mutateAsync: createEmailConfigFn } = useCreateNotificationConfigsEmail();
  const { mutateAsync: updateEmailConfigFn } = useUpdateNotificationConfigsEmail();

  const { mutateAsync: createAppPushConfigFn } = useCreateNotificationConfigsAppPush();
  const { mutateAsync: updateAppPushConfigFn } = useUpdateNotificationConfigsAppPush();

  const { mutateAsync: createWebPushConfigFn } = useCreateNotificationConfigsWebPush();
  const { mutateAsync: updateWebPushConfigFn } = useUpdateNotificationConfigsWebPush();

  // ========================= TABS ========================= //
  const tabs = [
    {
      key: 'EMAIL',
      label: 'email',
      content: (
        <Form methods={emailForm}>
          <SmsConfigForm />
        </Form>
      ),
    },
    {
      key: 'SMS',
      label: 'sms',
      content: (
        <Form methods={smsForm}>
          <SmsConfigForm />
        </Form>
      ),
    },
    {
      key: 'APP_PUSH',
      label: 'app-push',
      content: (
        <Form methods={appPushForm}>
          <SmsConfigForm />
        </Form>
      ),
    },
    {
      key: 'WEB_PUSH',
      label: 'web-push',
      content: (
        <Form methods={webPushForm}>
          <SmsConfigForm />
        </Form>
      ),
    },
  ];

  // ========================= CLOSE FORM ========================= //
  const closeForm = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  // ========================= SUBMIT ========================= //
  const handleSubmit = async () => {
    if (!notificationConfig?.id) return;
    const notifConfigFormValues = notifConfigForm.getValues();
    const smsFormValues = smsForm.getValues();
    const emailFormValues = emailForm.getValues();
    const appPushFormValues = appPushForm.getValues();
    const webPushFormValues = webPushForm.getValues();
    try {
      const results = await Promise.allSettled([
        smsFormValues
          ? notificationConfig?.smsId
            ? updateSmsConfigFn(smsFormValues as any)
            : createSmsConfigFn(smsFormValues as any)
          : Promise.resolve(null),
        emailFormValues
          ? notificationConfig?.emailId
            ? updateEmailConfigFn(emailFormValues as any)
            : createEmailConfigFn(emailFormValues as any)
          : Promise.resolve(null),
        appPushFormValues
          ? notificationConfig?.appPushId
            ? updateAppPushConfigFn(appPushFormValues as any)
            : createAppPushConfigFn(appPushFormValues as any)
          : Promise.resolve(null),
        webPushFormValues
          ? notificationConfig?.webPushId
            ? updateWebPushConfigFn(webPushFormValues as any)
            : createWebPushConfigFn(webPushFormValues as any)
          : Promise.resolve(null),
      ]);

      await updateNotifConfigFn({
        id: notificationConfig?.id,
        status: true,
        shouldPersist: notifConfigFormValues.shouldPersist || false,
        smsId: results[0].status === 'fulfilled' ? results[0].value?.sms_config_uuid : undefined,
        emailId:
          results[1].status === 'fulfilled' ? results[1].value?.email_config_uuid : undefined,
        appPushId:
          results[2].status === 'fulfilled' ? results[2].value?.app_push_config_uuid : undefined,
        webPushId:
          results[3].status === 'fulfilled' ? results[3].value?.web_push_config_uuid : undefined,
      });

      const failures = results.filter((r) => r.status === 'rejected');
      if (failures.length > 0) {
        // Warning notification به جای error
        // showWarning(`${failures.length} مورد با خطا مواجه شد`);
      }
    } catch (error) {
      console.error(error);
      // فقط اگه API پنجم fail کرد
      // showError('ذخیره نهایی با خطا مواجه شد');
    }
  };

  return (
    <Dialog {...dialogProps}>
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('edit-notification')}
        <IconButton onClick={closeForm} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent>
        <Stack direction="column" sx={{ height: '100%' }}>
          {/* Main Form */}
          <Form methods={notifConfigForm}>
            <MainNotificationForm />
          </Form>

          {/* Tabs */}
          <Tabs
            value={selectedTab}
            onChange={(e, newValue) => {
              setSelectedTab(newValue);
            }}
            variant="fullWidth"
            scrollButtons="auto"
            sx={{
              borderBottom: 1,
              px: 2,
              mt: 3,
            }}
          >
            {tabs.map((tab) => (
              <Tab key={tab.key} value={tab.key} label={t(tab.label)} iconPosition="start" />
            ))}
          </Tabs>

          {/* Tab Panels */}
          {dialogProps.open ? (
            tabs.map((tab) => (
              <TabPanel key={tab.key} value={tab.key} activeValue={selectedTab}>
                {tab.content}
              </TabPanel>
            ))
          ) : (
            <></>
          )}
        </Stack>
      </DialogContent>

      {/* Actions */}
      <DialogActions
        sx={{
          mt: 3,
          px: 3,
          py: 3,
        }}
      >
        <Button onClick={closeForm} variant="outlined" color="inherit">
          {t('cancel')}
        </Button>
        <Button onClick={handleSubmit} variant="contained">
          {t('confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
