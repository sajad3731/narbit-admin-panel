import type { NotificationChannel } from './channel.types';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from '@/locales';
import { isEditorContentEmpty } from '@/components/editor';
import { useNotificationConfigsTelegram } from '@/domains/notification-configs/telegram/hooks/useNotificationConfigsTelegram';
import { useCreateNotificationConfigsTelegram } from '@/domains/notification-configs/telegram/hooks/useCreateNotificationConfigsTelegram';
import { useUpdateNotificationConfigsTelegram } from '@/domains/notification-configs/telegram/hooks/useUpdateNotificationConfigsTelegram';

import type { MappedTemplateVariable } from '@/domains/notification-configs/mappers/notification-configs.mapper';

import { TelegramConfigForm } from '../forms/telegram-form';
import { type TelegramFormValues, telegramDefaultValues, getTelegramFormSchema } from '../schema';

export const useTelegramChannel = (
  telegramId?: string | null,
  variables?: MappedTemplateVariable[]
): NotificationChannel => {
  const { t } = useTranslate('common');

  const form = useForm<TelegramFormValues>({
    resolver: zodResolver(getTelegramFormSchema(t) as any),
    defaultValues: telegramDefaultValues,
    mode: 'onChange',
  });

  const { data, isFetching } = useNotificationConfigsTelegram(telegramId);
  const { mutateAsync: create } = useCreateNotificationConfigsTelegram();
  const { mutateAsync: update } = useUpdateNotificationConfigsTelegram();

  useEffect(() => {
    if (!data) return;
    form.reset({
      id: data.id,
      chat_id: data.chat_id || '',
      message_thread_id: data.message_thread_id != null ? String(data.message_thread_id) : '',
      message: data.message || '',
      status: data.status,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return {
    key: 'TELEGRAM',
    label: 'telegram',
    form,
    defaultValues: telegramDefaultValues,
    node: <TelegramConfigForm variables={variables} />,
    isLoading: isFetching,
    create,
    update,
    uuidKey: 'telegram_config_uuid',
    configIdField: 'telegramId',
    canCreate: (values) => !isEditorContentEmpty(values.message),
  };
};
