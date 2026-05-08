import type { UseMutationOptions } from '@tanstack/react-query';
import type { AppPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { updateAppPushConfigApiV1AdminNotificationConfigsAppPushAppPushConfigUuidPut } from 'src/api/generated/api';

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
) =>
  // const queryClient = useQueryClient();

  useMutation<AppPushConfigOutputDTOV1, any, MappedUpdateNotificationConfigsAppPushInput, unknown>({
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
