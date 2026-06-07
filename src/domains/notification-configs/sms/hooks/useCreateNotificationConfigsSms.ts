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
  // Creates a brand-new channel config: there is no cached detail to refresh,
  // and the list is invalidated once by the modal after the save settles.
  return useMutation<SMSConfigOutputDTOV1, any, MappedCreateNotificationConfigsSmsInput, unknown>({
    mutationKey: ['createSmsConfigApiV1AdminNotificationConfigsSmsPost'],
    mutationFn: (rawData) => {
      const data = mapCreateNotificationConfigsSmsInput(rawData);
      return createSmsConfigApiV1AdminNotificationConfigsSmsPost(data);
    },
    onSuccess: (data, variables, context) => {
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}
