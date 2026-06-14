import type { NotificationChannel } from './channel.types';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from 'src/locales';
import { useNotificationConfigsWebPush } from 'src/domains/notification-configs/web-push/hooks/useNotificationConfigsWebPush';
import { useCreateNotificationConfigsWebPush } from 'src/domains/notification-configs/web-push/hooks/useCreateNotificationConfigsWebPush';
import { useUpdateNotificationConfigsWebPush } from 'src/domains/notification-configs/web-push/hooks/useUpdateNotificationConfigsWebPush';

import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';

import { isEditorContentEmpty } from 'src/components/editor';

import { WebPushConfigForm } from '../forms/web-push-form';
import { type WebPushFormValues, webPushDefaultValues, getWebPushFormSchema } from '../schema';

export const useWebPushChannel = (
  webPushId?: string | null,
  variables?: MappedTemplateVariable[]
): NotificationChannel => {
  const { t } = useTranslate('common');

  const form = useForm<WebPushFormValues>({
    resolver: zodResolver(getWebPushFormSchema(t)),
    defaultValues: webPushDefaultValues,
    mode: 'onChange',
  });

  const { data, isFetching } = useNotificationConfigsWebPush(webPushId);
  const { mutateAsync: create } = useCreateNotificationConfigsWebPush();
  const { mutateAsync: update } = useUpdateNotificationConfigsWebPush();

  useEffect(() => {
    if (!data) return;
    form.reset({
      id: data.id,
      title: data.title || '',
      message: data.message || '',
      iconUrl: data.iconUrl || '',
      badgeUrl: data.badgeUrl || '',
      clickUrl: data.clickUrl || '',
      tag: data.tag || '',
      status: data.status || false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return {
    key: 'WEB_PUSH',
    label: 'web-push',
    form,
    defaultValues: webPushDefaultValues,
    node: <WebPushConfigForm variables={variables} />,
    isLoading: isFetching,
    create,
    update,
    uuidKey: 'web_push_config_uuid',
    configIdField: 'webPushId',
    canCreate: (values) => !isEditorContentEmpty(values.message),
  };
};
