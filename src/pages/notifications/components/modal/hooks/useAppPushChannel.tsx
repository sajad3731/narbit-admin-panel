import type { NotificationChannel } from './channel.types';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from 'src/locales';
import { useNotificationConfigsAppPush } from 'src/domains/notification-configs/app-push/hooks/useNotificationConfigsAppPush';
import { useCreateNotificationConfigsAppPush } from 'src/domains/notification-configs/app-push/hooks/useCreateNotificationConfigsAppPush';
import { useUpdateNotificationConfigsAppPush } from 'src/domains/notification-configs/app-push/hooks/useUpdateNotificationConfigsAppPush';

import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';

import { isEditorContentEmpty } from 'src/components/editor';

import { AppPushConfigForm } from '../forms/app-push-form';
import { type AppPushFormValues, appPushDefaultValues, getAppPushFormSchema } from '../schema';

export const useAppPushChannel = (
  appPushId?: string | null,
  variables?: MappedTemplateVariable[]
): NotificationChannel => {
  const { t } = useTranslate('common');

  const form = useForm<AppPushFormValues>({
    resolver: zodResolver(getAppPushFormSchema(t)),
    defaultValues: appPushDefaultValues,
    mode: 'onChange',
  });

  const { data, isFetching } = useNotificationConfigsAppPush(appPushId);
  const { mutateAsync: create } = useCreateNotificationConfigsAppPush();
  const { mutateAsync: update } = useUpdateNotificationConfigsAppPush();

  useEffect(() => {
    if (!data) return;
    form.reset({
      id: data.id,
      title: data.title || '',
      message: data.message || '',
      imageUrl: data.imageUrl || '',
      clickAction: data.clickAction || '',
      androidChannelId: data.androidChannelId || '',
      sound: data.sound || '',
      priority: data.priority || '',
      status: data.status || false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return {
    key: 'APP_PUSH',
    label: 'app-push',
    form,
    defaultValues: appPushDefaultValues,
    node: <AppPushConfigForm variables={variables} />,
    isLoading: isFetching,
    create,
    update,
    uuidKey: 'app_push_config_uuid',
    configIdField: 'appPushId',
    canCreate: (values) => !isEditorContentEmpty(values.message),
  };
};
