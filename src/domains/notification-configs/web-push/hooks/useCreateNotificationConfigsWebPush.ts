import type { UseMutationOptions } from '@tanstack/react-query';
import type { WebPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { createWebPushConfigApiV1AdminNotificationConfigsWebPushPost } from 'src/api/generated/api';

import {
  mapCreateNotificationConfigsWebPushInput,
  type MappedCreateNotificationConfigsWebPushInput,
} from '../mappers/create-notification-configs-web-push.mapper';

type OnSuccessCallback = (
  data: WebPushConfigOutputDTOV1,
  variables: MappedCreateNotificationConfigsWebPushInput,
  context: unknown
) => void;

type UseCreateNotificationConfigsOptions = Omit<
  UseMutationOptions<
    WebPushConfigOutputDTOV1,
    any,
    MappedCreateNotificationConfigsWebPushInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateNotificationConfigsWebPush = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateNotificationConfigsOptions
) =>
  // const queryClient = useQueryClient();

  useMutation<WebPushConfigOutputDTOV1, any, MappedCreateNotificationConfigsWebPushInput, unknown>({
    mutationKey: ['createWebPushConfigApiV1AdminNotificationConfigsWebPushPost'],
    mutationFn: (rawData: MappedCreateNotificationConfigsWebPushInput) => {
      const data = mapCreateNotificationConfigsWebPushInput(rawData);
      return createWebPushConfigApiV1AdminNotificationConfigsWebPushPost(data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      // queryClient.invalidateQueries({
      //   predicate: (query) => {
      //     const queryKey = String(query.queryKey[0] || '');
      //     return queryKey.includes('/api/v1/admin/notification-configs');
      //   },
      // });
    },
    ...options,
  });
