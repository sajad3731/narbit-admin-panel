import type { UseMutationOptions } from '@tanstack/react-query';
import type { SMSConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { updateSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidPut } from 'src/api/generated/api';

import {
  mapUpdateNotificationConfigsSmsInput,
  type MappedUpdateNotificationConfigsSmsInput,
} from '../mappers/update-notification-configs-sms.mapper';

type OnSuccessCallback = (
  data: SMSConfigOutputDTOV1,
  variables: MappedUpdateNotificationConfigsSmsInput,
  context: unknown
) => void;

type UseUpdateNotificationConfigsOptions = Omit<
  UseMutationOptions<SMSConfigOutputDTOV1, any, MappedUpdateNotificationConfigsSmsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNotificationConfigsSms = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNotificationConfigsOptions
) =>
  // const queryClient = useQueryClient();

  useMutation<SMSConfigOutputDTOV1, any, MappedUpdateNotificationConfigsSmsInput, unknown>({
    mutationKey: ['updateSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsSmsInput) => {
      const { id, ...data } = mapUpdateNotificationConfigsSmsInput(rawData);
      return updateSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidPut(id, data, signal);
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
