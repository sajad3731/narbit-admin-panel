import type { UseMutationOptions } from '@tanstack/react-query';
import type { NotificationConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { updateNotificationConfigApiV1AdminNotificationConfigsNotificationConfigUuidPut } from 'src/api/generated/api';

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
) =>
  // const queryClient = useQueryClient();

  useMutation<NotificationConfigOutputDTOV1, any, MappedUpdateNotificationConfigsInput, unknown>({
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
