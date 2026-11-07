import type { UseMutationOptions } from '@tanstack/react-query';
import type { TelegramConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { notificationCreateTelegramConfig } from '@/api/generated/api';

import {
  mapCreateNotificationConfigsTelegramInput,
  type MappedCreateNotificationConfigsTelegramInput,
} from '../mappers/create-notification-configs-telegram.mapper';

type OnSuccessCallback = (
  data: TelegramConfigOutputDTOV1,
  variables: MappedCreateNotificationConfigsTelegramInput,
  context: unknown
) => void;

type UseCreateNotificationConfigsTelegramOptions = Omit<
  UseMutationOptions<
    TelegramConfigOutputDTOV1,
    any,
    MappedCreateNotificationConfigsTelegramInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateNotificationConfigsTelegram = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateNotificationConfigsTelegramOptions
) =>
  // Creates a brand-new channel config: there is no cached detail to refresh,
  // and the list is invalidated once by the modal after the save settles.
  useMutation<
    TelegramConfigOutputDTOV1,
    any,
    MappedCreateNotificationConfigsTelegramInput,
    unknown
  >({
    mutationKey: ['notificationCreateTelegramConfig'],
    mutationFn: (rawData: MappedCreateNotificationConfigsTelegramInput) => {
      const data = mapCreateNotificationConfigsTelegramInput(rawData);
      return notificationCreateTelegramConfig(data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
