import type { UseMutationOptions } from '@tanstack/react-query';
import type { WebPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidPut } from 'src/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import {
  mapUpdateNotificationConfigsWebPushInput,
  type MappedUpdateNotificationConfigsWebPushInput,
} from '../mappers/update-notification-configs-web-push.mapper';

type OnSuccessCallback = (
  data: WebPushConfigOutputDTOV1,
  variables: MappedUpdateNotificationConfigsWebPushInput,
  context: unknown
) => void;

type UseUpdateNotificationConfigsOptions = Omit<
  UseMutationOptions<
    WebPushConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsWebPushInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNotificationConfigsWebPush = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNotificationConfigsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<
    WebPushConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsWebPushInput,
    unknown
  >({
    mutationKey: ['updateWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsWebPushInput) => {
      const { id, ...data } = mapUpdateNotificationConfigsWebPushInput(rawData);
      return updateWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidPut(
        id,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      // Refresh only this channel's detail; the list is invalidated once by the
      // modal after the whole save settles (see notifications modal handleSubmit).
      queryClient.invalidateQueries({
        queryKey: notificationKeys.channel('webPush', variables.id),
      });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
