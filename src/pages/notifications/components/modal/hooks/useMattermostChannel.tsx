import type { NotificationChannel } from './channel.types';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from '@/locales';
import { useNotificationConfigsMattermost } from '@/domains/notification-configs/mattermost/hooks/useNotificationConfigsMattermost';
import { useCreateNotificationConfigsMattermost } from '@/domains/notification-configs/mattermost/hooks/useCreateNotificationConfigsMattermost';
import { useUpdateNotificationConfigsMattermost } from '@/domains/notification-configs/mattermost/hooks/useUpdateNotificationConfigsMattermost';

import type { MappedTemplateVariable } from '@/domains/notification-configs/mappers/notification-configs.mapper';

import { MattermostConfigForm } from '../forms/mattermost-form';
import {
  type MattermostFormValues,
  mattermostDefaultValues,
  getMattermostFormSchema,
} from '../schema';

export const useMattermostChannel = (
  mattermostId?: string | null,
  variables?: MappedTemplateVariable[]
): NotificationChannel => {
  const { t } = useTranslate('common');

  const form = useForm<MattermostFormValues>({
    resolver: zodResolver(getMattermostFormSchema(t) as any),
    defaultValues: mattermostDefaultValues,
    mode: 'onChange',
  });

  const { data, isFetching } = useNotificationConfigsMattermost(mattermostId);
  const { mutateAsync: create } = useCreateNotificationConfigsMattermost();
  const { mutateAsync: update } = useUpdateNotificationConfigsMattermost();

  useEffect(() => {
    if (!data) return;
    form.reset({
      id: data.id,
      // The url itself never comes back; the field stays empty and only the
      // masked tail is shown, next to the input.
      webhook_url: '',
      channel: data.channel || '',
      message: data.message || '',
      status: data.status,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return {
    key: 'MATTERMOST',
    label: 'mattermost',
    form,
    defaultValues: mattermostDefaultValues,
    node: (
      <MattermostConfigForm variables={variables} webhookUrlMasked={data?.webhook_url_masked} />
    ),
    isLoading: isFetching,
    create,
    update,
    uuidKey: 'mattermost_config_uuid',
    configIdField: 'mattermostId',
    // Nothing can be posted without the webhook to post it to.
    canCreate: (values) => Boolean(values.webhook_url),
  };
};
