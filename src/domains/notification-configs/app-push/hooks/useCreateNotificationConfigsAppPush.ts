import type { UseMutationOptions } from '@tanstack/react-query';
import type { AppPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { createAppPushConfigApiV1AdminNotificationConfigsAppPushPost } from 'src/api/generated/api';

import {
  mapCreateNotificationConfigsAppPushInput,
  type MappedCreateNotificationConfigsAppPushInput,
} from '../mappers/create-notification-configs-app-push.mapper';

type OnSuccessCallback = (
  data: AppPushConfigOutputDTOV1,
  variables: MappedCreateNotificationConfigsAppPushInput,
  context: unknown
) => void;

type UseCreateNotificationConfigsOptions = Omit<
  UseMutationOptions<
    AppPushConfigOutputDTOV1,
    any,
    MappedCreateNotificationConfigsAppPushInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateNotificationConfigsAppPush = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateNotificationConfigsOptions
) =>
  // Creates a brand-new channel config: there is no cached detail to refresh,
  // and the list is invalidated once by the modal after the save settles.
  useMutation<AppPushConfigOutputDTOV1, any, MappedCreateNotificationConfigsAppPushInput, unknown>({
    mutationKey: ['createAppPushConfigApiV1AdminNotificationConfigsAppPushPost'],
    mutationFn: (rawData: MappedCreateNotificationConfigsAppPushInput) => {
      const data = mapCreateNotificationConfigsAppPushInput(rawData);
      return createAppPushConfigApiV1AdminNotificationConfigsAppPushPost(data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
