import type { UseMutationOptions } from '@tanstack/react-query';
import type { MappedCreateNotificationConfigsSmsInput } from '../mappers/create-notification-configs-sms.mapper';

import { useMutation } from '@tanstack/react-query';

import {
  type SMSConfigOutputDTOV1,
  createSmsConfigApiV1AdminNotificationConfigsSmsPost,
} from 'src/api/generated/api';

import { mapCreateNotificationConfigsSmsInput } from '../mappers/create-notification-configs-sms.mapper';

type OnSuccessCallback = (
  data: SMSConfigOutputDTOV1,
  variables: MappedCreateNotificationConfigsSmsInput,
  context: unknown
) => void;

type UseCreateNotificationConfigsSmsOptions = Omit<
  UseMutationOptions<SMSConfigOutputDTOV1, any, MappedCreateNotificationConfigsSmsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
> & {
  onSuccess?: OnSuccessCallback;
};

export function useCreateNotificationConfigsSms(options?: UseCreateNotificationConfigsSmsOptions) {
  // const queryClient = useQueryClient();

  return useMutation<SMSConfigOutputDTOV1, any, MappedCreateNotificationConfigsSmsInput, unknown>({
    mutationKey: ['createSmsConfigApiV1AdminNotificationConfigsSmsPost'],
    mutationFn: (rawData) => {
      const data = mapCreateNotificationConfigsSmsInput(rawData);
      return createSmsConfigApiV1AdminNotificationConfigsSmsPost(data);
    },
    onSuccess: (data, variables, context) => {
      // queryClient.invalidateQueries({
      //   predicate: (query) => {
      //     const queryKey = String(query.queryKey[0] || '');
      //     return queryKey.includes('/api/v1/admin/notification-configs');
      //   },
      // });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}
