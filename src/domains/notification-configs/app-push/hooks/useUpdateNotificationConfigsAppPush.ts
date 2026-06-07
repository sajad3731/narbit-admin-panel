import type { UseMutationOptions } from '@tanstack/react-query';
import type { AppPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidPut } from 'src/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import {
  mapUpdateNotificationConfigsAppPushInput,
  type MappedUpdateNotificationConfigsAppPushInput,
} from '../mappers/update-notification-configs-app-push.mapper';

type OnSuccessCallback = (
  data: AppPushConfigOutputDTOV1,
  variables: MappedUpdateNotificationConfigsAppPushInput,
  context: unknown
) => void;

type UseUpdateNotificationConfigsOptions = Omit<
  UseMutationOptions<
    AppPushConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsAppPushInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNotificationConfigsAppPush = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNotificationConfigsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<
    AppPushConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsAppPushInput,
    unknown
  >({
    mutationKey: ['updateAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsAppPushInput) => {
      const { id, ...data } = mapUpdateNotificationConfigsAppPushInput(rawData);
      return updateAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidPut(
        id,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      // Refresh only this channel's detail; the list is invalidated once by the
      // modal after the whole save settles (see notifications modal handleSubmit).
      queryClient.invalidateQueries({
        queryKey: notificationKeys.channel('appPush', variables.id),
      });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
