import type { DialogProps } from '@mui/material';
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
import { useQueryClient } from '@tanstack/react-query';

import {
  Tab,
  Box,
  Tabs,
  Stack,
  Dialog,
  Button,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';

import { cleanEmptyParams } from 'src/utils/params';

import { useTranslate } from 'src/locales';
import { useNotificationConfigs } from 'src/domains/notification-configs/hooks/useNotificationConfigs';
import { useNotificationConfigsSms } from 'src/domains/notification-configs/sms/hooks/useNotificationConfigsSms';
import { useUpdateNotificationConfigs } from 'src/domains/notification-configs/hooks/useUpdateNotificationConfigs';
import { useNotificationConfigsEmail } from 'src/domains/notification-configs/email/hooks/useNotificationConfigsEmail';
import { useCreateNotificationConfigsSms } from 'src/domains/notification-configs/sms/hooks/useCreateNotificationConfigsSms';
import { useUpdateNotificationConfigsSms } from 'src/domains/notification-configs/sms/hooks/useUpdateNotificationConfigsSms';
import { useNotificationConfigsAppPush } from 'src/domains/notification-configs/app-push/hooks/useNotificationConfigsAppPush';
import { useNotificationConfigsWebPush } from 'src/domains/notification-configs/web-push/hooks/useNotificationConfigsWebPush';
import { useCreateNotificationConfigsEmail } from 'src/domains/notification-configs/email/hooks/useCreateNotificationConfigsEmail';
import { useUpdateNotificationConfigsEmail } from 'src/domains/notification-configs/email/hooks/useUpdateNotificationConfigsEmail';
import { useUpdateNotificationConfigsAppPush } from 'src/domains/notification-configs/app-push/hooks/useUpdateNotificationConfigsAppPush';
import { useCreateNotificationConfigsAppPush } from 'src/domains/notification-configs/app-push/hooks/useCreateNotificationConfigsAppPush';
import { useUpdateNotificationConfigsWebPush } from 'src/domains/notification-configs/web-push/hooks/useUpdateNotificationConfigsWebPush';
import { useCreateNotificationConfigsWebPush } from 'src/domains/notification-configs/web-push/hooks/useCreateNotificationConfigsWebPush';

import { toast } from 'src/components/snackbar';
import { Form } from 'src/components/hook-form/form-provider';

import { SmsConfigForm } from './forms/sms-form';
import { TabPanel } from './components/tab-panel';
import { EmailConfigForm } from './forms/email-form';
import { MainNotificationForm } from './forms/main-form';
import { AppPushConfigForm } from './forms/app-push-form';
import { WebPushConfigForm } from './forms/web-push-form';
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
  notificationConfigId?: string | null;
};

export const NotificationConfigsModal: FC<NotificationConfigsModalProps> = ({
  notificationConfigId,
  ...dialogProps
}) => {
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);
  const [selectedTab, setSelectedTab] = useState<string>('EMAIL');
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  // ========================= QUERY CLIENT ========================= //
  const queryClient = useQueryClient();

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
    resolver: zodResolver(getEmailFormSchema(t) as any),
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

  // ========================= CLOSE FORM ========================= //
  const closeForm = () => {
    if (!dialogProps.onClose || submitLoading) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    notifConfigForm.reset(notificationConfigDefaultValues);
    smsForm.reset(smsDefaultValues);
    emailForm.reset(emailDefaultValues);
    appPushForm.reset(appPushDefaultValues);
    webPushForm.reset(webPushDefaultValues);
    setSelectedTab('EMAIL');
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  // ========================= APIs ========================= //
  const { data: notificationConfig, isFetching: notificationConfigLoading } =
    useNotificationConfigs(notificationConfigId);
  const { mutateAsync: updateNotifConfigFn } = useUpdateNotificationConfigs(closeForm);

  const { data: smsConfigData, isFetching: smsConfigDataLoading } = useNotificationConfigsSms(
    notificationConfig?.smsId
  );
  const { mutateAsync: createSmsConfigFn } = useCreateNotificationConfigsSms();
  const { mutateAsync: updateSmsConfigFn } = useUpdateNotificationConfigsSms();

  const { data: emailConfigData, isFetching: emailConfigDataLoading } = useNotificationConfigsEmail(
    notificationConfig?.emailId
  );
  const { mutateAsync: createEmailConfigFn } = useCreateNotificationConfigsEmail();
  const { mutateAsync: updateEmailConfigFn } = useUpdateNotificationConfigsEmail();

  const { data: appPushConfigData, isFetching: appPushConfigDataLoading } =
    useNotificationConfigsAppPush(notificationConfig?.appPushId);
  const { mutateAsync: createAppPushConfigFn } = useCreateNotificationConfigsAppPush();
  const { mutateAsync: updateAppPushConfigFn } = useUpdateNotificationConfigsAppPush();

  const { data: webPushConfigData, isFetching: webPushConfigDataLoading } =
    useNotificationConfigsWebPush(notificationConfig?.webPushId);
  const { mutateAsync: createWebPushConfigFn } = useCreateNotificationConfigsWebPush();
  const { mutateAsync: updateWebPushConfigFn } = useUpdateNotificationConfigsWebPush();

  // ========================= PUT OLD DATA IN FORM ========================= //
  useEffect(() => {
    if (!notificationConfig) return;
    notifConfigForm.setValue('type', notificationConfig.type);
    notifConfigForm.setValue('category', notificationConfig.category);
    notifConfigForm.setValue('shouldPersist', notificationConfig.shouldPersist);
    notifConfigForm.setValue('smsId', notificationConfig.smsId);
    notifConfigForm.setValue('emailId', notificationConfig.emailId);
    notifConfigForm.setValue('appPushId', notificationConfig.appPushId);
    notifConfigForm.setValue('webPushId', notificationConfig.webPushId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationConfig]);

  useEffect(() => {
    if (!smsConfigData) return;
    smsForm.reset({
      id: smsConfigData.id,
      message: smsConfigData.message || '',
      status: smsConfigData.status,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [smsConfigData]);

  useEffect(() => {
    if (!emailConfigData) return;
    emailForm.reset({
      id: emailConfigData.id,
      message: emailConfigData.message || '',
      status: emailConfigData.status || false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emailConfigData]);

  useEffect(() => {
    if (!appPushConfigData) return;
    appPushForm.reset({
      id: appPushConfigData.id,
      message: appPushConfigData.message || '',
      status: appPushConfigData.status || false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appPushConfigData]);

  useEffect(() => {
    if (!webPushConfigData) return;
    webPushForm.reset({
      id: webPushConfigData.id,
      message: webPushConfigData.message || '',
      status: webPushConfigData.status || false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webPushConfigData]);

  // ========================= TABS ========================= //
  const tabs = [
    {
      key: 'EMAIL',
      label: 'email',
      content: (
        <Form methods={emailForm}>
          <EmailConfigForm />
        </Form>
      ),
      loading: emailConfigDataLoading,
    },
    {
      key: 'SMS',
      label: 'sms',
      content: (
        <Form methods={smsForm}>
          <SmsConfigForm />
        </Form>
      ),
      loading: smsConfigDataLoading,
    },
    {
      key: 'APP_PUSH',
      label: 'app-push',
      content: (
        <Form methods={appPushForm}>
          <AppPushConfigForm />
        </Form>
      ),
      loading: appPushConfigDataLoading,
    },
    {
      key: 'WEB_PUSH',
      label: 'web-push',
      content: (
        <Form methods={webPushForm}>
          <WebPushConfigForm />
        </Form>
      ),
      loading: webPushConfigDataLoading,
    },
  ];

  // ========================= SUBMIT ========================= //
  const handleSubmit = async () => {
    if (!notificationConfig?.id || submitLoading) return;
    const notifConfigFormValues = notifConfigForm.getValues();
    const smsFormValues = smsForm.getValues();
    const emailFormValues = emailForm.getValues();
    const appPushFormValues = appPushForm.getValues();
    const webPushFormValues = webPushForm.getValues();

    setSubmitLoading(true);
    try {
      const results = await Promise.allSettled([
        smsFormValues?.id
          ? updateSmsConfigFn(cleanEmptyParams(smsFormValues) as any)
          : smsFormValues.message
            ? createSmsConfigFn(cleanEmptyParams(smsFormValues) as any)
            : Promise.resolve(null),
        emailFormValues?.id
          ? updateEmailConfigFn(cleanEmptyParams(emailFormValues) as any)
          : emailFormValues.message
            ? createEmailConfigFn(cleanEmptyParams(emailFormValues) as any)
            : Promise.resolve(null),
        appPushFormValues.id
          ? updateAppPushConfigFn(cleanEmptyParams(appPushFormValues) as any)
          : appPushFormValues.message
            ? createAppPushConfigFn(cleanEmptyParams(appPushFormValues) as any)
            : Promise.resolve(null),
        webPushFormValues.id
          ? updateWebPushConfigFn(cleanEmptyParams(webPushFormValues) as any)
          : webPushFormValues.message
            ? createWebPushConfigFn(cleanEmptyParams(webPushFormValues) as any)
            : Promise.resolve(null),
      ]);

      const failures = results.filter((r) => r.status === 'rejected');
      if (failures.length > 0) {
        toast.warning(m('notifications.partial-save-warning', { count: failures.length }));
      }

      await updateNotifConfigFn({
        id: notificationConfig.id,
        status: true,
        shouldPersist: notifConfigFormValues.shouldPersist || false,
        smsId:
          results[0].status === 'fulfilled'
            ? (results[0].value?.sms_config_uuid ?? notifConfigFormValues.smsId ?? undefined)
            : undefined,
        emailId:
          results[1].status === 'fulfilled'
            ? (results[1].value?.email_config_uuid ?? notifConfigFormValues.emailId ?? undefined)
            : undefined,
        appPushId:
          results[2].status === 'fulfilled'
            ? (results[2].value?.app_push_config_uuid ??
              notifConfigFormValues.appPushId ??
              undefined)
            : undefined,
        webPushId:
          results[3].status === 'fulfilled'
            ? (results[3].value?.web_push_config_uuid ??
              notifConfigFormValues.webPushId ??
              undefined)
            : undefined,
      });

      toast.success(m('notifications.save-success'));
    } catch (error) {
      // Per-request API error toasts are shown globally by the axios interceptor.
      console.error(error);
    } finally {
      setSubmitLoading(false);
    }
  };

  // ========================= RENDER ========================= //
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
          <Box sx={{ position: 'relative' }}>
            <Form methods={notifConfigForm}>
              {notificationConfigLoading && (
                <Stack
                  sx={{
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                    inset: 0,
                    backdropFilter: 'blur(2px)',
                    zIndex: 10,
                  }}
                  alignItems="center"
                  justifyContent="center"
                >
                  <CircularProgress size={32} />
                </Stack>
              )}
              <MainNotificationForm />
            </Form>
          </Box>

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
          {dialogProps.open
            ? tabs.map((tab) => (
                <TabPanel
                  key={tab.key}
                  value={tab.key}
                  activeValue={selectedTab}
                  loading={tab.loading || notificationConfigLoading}
                >
                  {tab.content}
                </TabPanel>
              ))
            : null}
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
        <Button onClick={closeForm} variant="outlined" color="inherit" disabled={submitLoading}>
          {t('cancel')}
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          loading={submitLoading}
          disabled={notificationConfigLoading}
        >
          {t('confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
