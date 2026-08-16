import type { UseMutationOptions } from '@tanstack/react-query';
import type { MattermostConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { notificationCreateMattermostConfig } from '@/api/generated/api';

import {
  mapCreateNotificationConfigsMattermostInput,
  type MappedCreateNotificationConfigsMattermostInput,
} from '../mappers/create-notification-configs-mattermost.mapper';

type OnSuccessCallback = (
  data: MattermostConfigOutputDTOV1,
  variables: MappedCreateNotificationConfigsMattermostInput,
  context: unknown
) => void;

type UseCreateNotificationConfigsMattermostOptions = Omit<
  UseMutationOptions<
    MattermostConfigOutputDTOV1,
    any,
    MappedCreateNotificationConfigsMattermostInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateNotificationConfigsMattermost = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateNotificationConfigsMattermostOptions
) =>
  // Creates a brand-new channel config: there is no cached detail to refresh,
  // and the list is invalidated once by the modal after the save settles.
  useMutation<
    MattermostConfigOutputDTOV1,
    any,
    MappedCreateNotificationConfigsMattermostInput,
    unknown
  >({
    mutationKey: ['notificationCreateMattermostConfig'],
    mutationFn: (rawData: MappedCreateNotificationConfigsMattermostInput) => {
      const data = mapCreateNotificationConfigsMattermostInput(rawData);
      return notificationCreateMattermostConfig(data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
