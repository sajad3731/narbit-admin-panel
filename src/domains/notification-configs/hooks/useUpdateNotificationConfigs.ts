import type { UseMutationOptions } from '@tanstack/react-query';
import type { NotificationConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateNotificationConfigApiV1AdminNotificationConfigsNotificationConfigUuidPut } from 'src/api/generated/api';

import { notificationKeys } from '../notification-configs.keys';
import {
  mapUpdateNotificationConfigsInput,
  type MappedUpdateNotificationConfigsInput,
} from '../mappers/update-notification-configs.mapper';

type OnSuccessCallback = (
  data: NotificationConfigOutputDTOV1,
  variables: MappedUpdateNotificationConfigsInput,
  context: unknown
) => void;

type UseUpdateNotificationConfigsOptions = Omit<
  UseMutationOptions<
    NotificationConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNotificationConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNotificationConfigsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<
    NotificationConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsInput,
    unknown
  >({
    mutationKey: ['updateNotificationConfigApiV1AdminNotificationConfigsNotificationConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsInput) => {
      const { notificationConfigUuid, ...data } = mapUpdateNotificationConfigsInput(rawData);
      return updateNotificationConfigApiV1AdminNotificationConfigsNotificationConfigUuidPut(
        notificationConfigUuid,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      // Refresh only this config's detail; the list is invalidated once by the
      // modal after the whole save settles (see notifications modal handleSubmit).
      queryClient.invalidateQueries({ queryKey: notificationKeys.config(variables.id) });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
