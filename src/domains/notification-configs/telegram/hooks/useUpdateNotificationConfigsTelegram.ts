import type { UseMutationOptions } from '@tanstack/react-query';
import type { TelegramConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { notificationUpdateTelegramConfig } from '@/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import {
  mapUpdateNotificationConfigsTelegramInput,
  type MappedUpdateNotificationConfigsTelegramInput,
} from '../mappers/update-notification-configs-telegram.mapper';

type OnSuccessCallback = (
  data: TelegramConfigOutputDTOV1,
  variables: MappedUpdateNotificationConfigsTelegramInput,
  context: unknown
) => void;

type UseUpdateNotificationConfigsTelegramOptions = Omit<
  UseMutationOptions<
    TelegramConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsTelegramInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNotificationConfigsTelegram = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNotificationConfigsTelegramOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<
    TelegramConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsTelegramInput,
    unknown
  >({
    mutationKey: ['notificationUpdateTelegramConfig'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsTelegramInput) => {
      const { id, ...data } = mapUpdateNotificationConfigsTelegramInput(rawData);
      return notificationUpdateTelegramConfig(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      // Refresh only this channel's detail; the list is invalidated once by the
      // modal after the whole save settles (see notifications modal handleSubmit).
      queryClient.invalidateQueries({
        queryKey: notificationKeys.channel('telegram', variables.id),
      });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
