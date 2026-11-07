import type { NotificationConfigFormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { type FC, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Tab,
  Tabs,
} from '@mui/material';

import { Dialog, type DialogProps } from '@/components/dialog';

import { cleanEmptyParams } from '@/utils/params';

import { useNotificationConfigs } from '@/domains/notification-configs/hooks/useNotificationConfigs';
import { useUpdateNotificationConfigs } from '@/domains/notification-configs/hooks/useUpdateNotificationConfigs';
import { isNotificationListQuery } from '@/domains/notification-configs/notification-configs.keys';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { NOTIFICATION_CHANNEL_WRITE_PERMS } from '../../permissions';

import { Form } from '@/components/hook-form/form-provider';
import { toast } from '@/components/snackbar';

import { LoadingSection } from '@/components/loading-section';
import { TabPanel } from './components/tab-panel';
import { MainNotificationForm } from './forms/main-form';
import { useAppPushChannel } from './hooks/useAppPushChannel';
import { useEmailChannel } from './hooks/useEmailChannel';
import { useMattermostChannel } from './hooks/useMattermostChannel';
import { useSmsChannel } from './hooks/useSmsChannel';
import { useTelegramChannel } from './hooks/useTelegramChannel';
import { useWebPushChannel } from './hooks/useWebPushChannel';
import { getNotificationConfigFormSchema, notificationConfigDefaultValues } from './schema';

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

  // ========================= MAIN CONFIG ========================= //
  const notifConfigForm = useForm<NotificationConfigFormValues>({
    resolver: zodResolver(getNotificationConfigFormSchema(t)),
    defaultValues: notificationConfigDefaultValues,
    mode: 'onChange',
  });

  const { data: notificationConfig, isFetching: notificationConfigLoading } =
    useNotificationConfigs(notificationConfigId);
  const { mutateAsync: updateNotifConfigFn } = useUpdateNotificationConfigs();

  // ========================= CHANNELS ========================= //
  // Each channel owns its form, data fetching, mutations and reset wiring.
  // Order here drives the tab order (EMAIL is the default tab).
  const channels = [
    useEmailChannel(notificationConfig?.emailId, notificationConfig?.variables),
    useSmsChannel(notificationConfig?.smsId, notificationConfig?.variables),
    useAppPushChannel(notificationConfig?.appPushId, notificationConfig?.variables),
    useWebPushChannel(notificationConfig?.webPushId, notificationConfig?.variables),
    useMattermostChannel(notificationConfig?.mattermostId, notificationConfig?.variables),
    useTelegramChannel(notificationConfig?.telegramId, notificationConfig?.variables),
  ];

  // ========================= DIRTY STATE ========================= //
  // react-hook-form's `formState` is a Proxy: a field is only change-tracked
  // once it is read during render. We read isDirty here (not just inside the
  // submit handler) so the subscription is enabled — otherwise RHF skips
  // computing it and `formState.isDirty` stays a stale `false`, making submit
  // wrongly think nothing changed and silently close without saving.
  const dirtyChannels = channels.filter((channel) => channel.form.formState.isDirty);
  const isMainConfigDirty = notifConfigForm.formState.isDirty;

  // ========================= CLOSE FORM ========================= //
  // Resets every form and dismisses the dialog. No cache invalidation here —
  // a plain cancel must not refetch anything; the save flow refreshes the list
  // itself (see handleSubmit), and each channel/config mutation already refreshes
  // its own detail in the mutation hook.
  const resetAndClose = () => {
    dialogProps.onClose?.({}, 'escapeKeyDown');
    notifConfigForm.reset(notificationConfigDefaultValues);
    channels.forEach((channel) => channel.form.reset(channel.defaultValues));
    setSelectedTab('EMAIL');
  };

  // User-initiated close (cancel / X) — ignored while a save is in flight.
  const closeForm = () => {
    if (submitLoading) return;
    resetAndClose();
  };

  // ========================= PUT OLD DATA IN MAIN FORM ========================= //
  useEffect(() => {
    if (!notificationConfig) return;
    // reset (not setValue) so the form baseline matches the loaded data and
    // formState.isDirty reflects only the user's own edits.
    notifConfigForm.reset({
      type: notificationConfig.type,
      title: notificationConfig.title,
      category: notificationConfig.category,
      message: notificationConfig.message ?? '',
      navigation_link: notificationConfig.navigation_link ?? '',
      image_url: notificationConfig.image_url ?? '',
      shouldPersist: notificationConfig.shouldPersist,
      smsId: notificationConfig.smsId,
      emailId: notificationConfig.emailId,
      appPushId: notificationConfig.appPushId,
      webPushId: notificationConfig.webPushId,
      mattermostId: notificationConfig.mattermostId,
      telegramId: notificationConfig.telegramId,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationConfig]);

  // ========================= SUBMIT ========================= //
  const handleSubmit = async () => {
    if (!notificationConfig?.id || submitLoading) return;

    // Validate the main form and every channel about to be sent before doing
    // anything. trigger() runs the zod schema and surfaces inline errors; the
    // channel forms validate onChange only, so untouched required fields (e.g.
    // an email variant) would otherwise slip through. On failure, open the first
    // invalid channel's tab and say so — the error may sit off-screen.
    const [isMainConfigValid, ...channelsValid] = await Promise.all([
      notifConfigForm.trigger(),
      ...dirtyChannels.map((channel) => channel.form.trigger()),
    ]);
    const invalidChannel = dirtyChannels.find((_, index) => !channelsValid[index]);
    if (!isMainConfigValid || invalidChannel) {
      if (invalidChannel) setSelectedTab(invalidChannel.key);
      toast.error(m('notifications.form-invalid'));
      return;
    }

    const notifConfigFormValues = notifConfigForm.getValues();

    // Nothing changed — just dismiss the dialog without hitting the API.
    // dirtyChannels / isMainConfigDirty are derived during render so RHF keeps
    // the dirty state up to date (see the DIRTY STATE block above).
    if (!dirtyChannels.length && !isMainConfigDirty) {
      resetAndClose();
      return;
    }

    setSubmitLoading(true);
    try {
      const payloads = dirtyChannels.map((channel) => ({
        channel,
        values: channel.form.getValues(),
      }));

      const results = await Promise.allSettled(
        payloads.map(({ channel, values }) =>
          values.id
            ? channel.update(cleanEmptyParams(values) as any)
            : channel.canCreate(values)
              ? channel.create(cleanEmptyParams(values) as any)
              : Promise.resolve(null)
        )
      );

      const failures = results.filter((result) => result.status === 'rejected');
      if (failures.length > 0) {
        toast.warning(m('notifications.partial-save-warning', { count: failures.length }));
      }

      // Refresh the table once for the whole save. Each channel/config mutation
      // already invalidated its own detail; here we only refresh the list rows
      // (status / linked channels may have changed) without touching the cached
      // detail of channels the user never opened.
      queryClient.invalidateQueries({
        predicate: (query) => isNotificationListQuery(query.queryKey),
      });

      // Start from the currently linked ids and only override channels that
      // were just created (an update keeps the same uuid).
      const linkedIds = {
        smsId: notifConfigFormValues.smsId ?? undefined,
        emailId: notifConfigFormValues.emailId ?? undefined,
        appPushId: notifConfigFormValues.appPushId ?? undefined,
        webPushId: notifConfigFormValues.webPushId ?? undefined,
        mattermostId: notifConfigFormValues.mattermostId ?? undefined,
        telegramId: notifConfigFormValues.telegramId ?? undefined,
      };
      let linkedNewChannel = false;
      payloads.forEach(({ channel, values }, index) => {
        const result = results[index];
        if (result.status === 'fulfilled' && result.value?.[channel.uuidKey] && !values.id) {
          linkedIds[channel.configIdField] = result.value[channel.uuidKey];
          linkedNewChannel = true;
        }
      });

      // The parent config only needs a write when persistence toggled or a new
      // channel config must be linked to it.
      if (isMainConfigDirty || linkedNewChannel) {
        await updateNotifConfigFn({
          id: notificationConfig.id,
          status: true,
          message: notifConfigFormValues.message ?? null,
          navigation_link: notifConfigFormValues.navigation_link ?? null,
          image_url: notifConfigFormValues.image_url ?? null,
          shouldPersist: notifConfigFormValues.shouldPersist || false,
          ...linkedIds,
        });
      }

      if (!failures.length) {
        toast.success(m('notifications.save-success'));
        resetAndClose();
      }
    } catch (error) {
      // Per-request API error toasts are shown globally by the axios interceptor.
      console.error(error);
    } finally {
      setSubmitLoading(false);
    }
  };

  // ========================= RENDER ========================= //
  return (
    <Dialog {...dialogProps} onClose={closeForm}>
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
      </DialogTitle>
      {/* Content */}
      <DialogContent>
        <Stack direction="column" sx={{ height: '100%' }}>
          {/* Main Form */}
          <Box sx={{ position: 'relative' }}>
            <Form methods={notifConfigForm}>
              <LoadingSection show={notificationConfigLoading} />
              <MainNotificationForm variables={notificationConfig?.variables ?? []} />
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
            {channels.map((channel) => (
              <Tab
                key={channel.key}
                value={channel.key}
                label={t(channel.label)}
                iconPosition="start"
              />
            ))}
          </Tabs>

          {/* Tab Panels */}
          {dialogProps.open
            ? channels.map((channel) => (
                <TabPanel
                  key={channel.key}
                  value={channel.key}
                  activeValue={selectedTab}
                  loading={channel.isLoading || notificationConfigLoading}
                >
                  <Form methods={channel.form}>{channel.node}</Form>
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
        <Can
          perm={
            notificationConfigId
              ? PERM.notificationUpdateNotificationConfig
              : PERM.notificationCreateNotificationConfig
          }
          allOf={NOTIFICATION_CHANNEL_WRITE_PERMS}
        >
          <Button
            onClick={handleSubmit}
            variant="contained"
            loading={submitLoading}
            disabled={notificationConfigLoading}
          >
            {t('confirm')}
          </Button>
        </Can>
      </DialogActions>
    </Dialog>
  );
};
