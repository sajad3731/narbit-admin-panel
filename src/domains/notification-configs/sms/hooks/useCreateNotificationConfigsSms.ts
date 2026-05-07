import type { UseMutationOptions } from '@tanstack/react-query';
import type { SMSConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createSmsConfigApiV1AdminNotificationConfigsSmsPost } from 'src/api/generated/api';

import {
  mapCreateNotificationConfigsSmsInput,
  type MappedCreateNotificationConfigsSmsInput,
} from '../mappers/create-notification-configs-sms.mapper';

type OnSuccessCallback = (
  data: SMSConfigOutputDTOV1,
  variables: MappedCreateNotificationConfigsSmsInput,
  context: unknown
) => void;

type UseUpdateNotificationConfigsOptions = Omit<
  UseMutationOptions<SMSConfigOutputDTOV1, any, MappedCreateNotificationConfigsSmsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNotificationConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNotificationConfigsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<SMSConfigOutputDTOV1, any, MappedCreateNotificationConfigsSmsInput, unknown>({
    mutationKey: ['createSmsConfigApiV1AdminNotificationConfigsSmsPost'],
    mutationFn: (rawData: MappedCreateNotificationConfigsSmsInput) => {
      const data = mapCreateNotificationConfigsSmsInput(rawData);
      return createSmsConfigApiV1AdminNotificationConfigsSmsPost(data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] ===
          'https://beta-backoffice.devnar.surf/api/v1/admin/notification-configs',
      });
    },
    ...options,
  });
};
