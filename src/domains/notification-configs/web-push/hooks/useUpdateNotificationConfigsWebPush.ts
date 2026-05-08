import type { UseMutationOptions } from '@tanstack/react-query';
import type { WebPushConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { updateWebPushConfigApiV1AdminNotificationConfigsWebPushWebPushConfigUuidPut } from 'src/api/generated/api';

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
) =>
  // const queryClient = useQueryClient();

  useMutation<WebPushConfigOutputDTOV1, any, MappedUpdateNotificationConfigsWebPushInput, unknown>({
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
