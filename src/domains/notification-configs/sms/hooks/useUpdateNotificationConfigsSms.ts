import type { UseMutationOptions } from '@tanstack/react-query';
import type { SMSConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidPut } from 'src/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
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
) => {
  const queryClient = useQueryClient();

  return useMutation<SMSConfigOutputDTOV1, any, MappedUpdateNotificationConfigsSmsInput, unknown>({
    mutationKey: ['updateSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsSmsInput) => {
      const { id, ...data } = mapUpdateNotificationConfigsSmsInput(rawData);
      return updateSmsConfigApiV1AdminNotificationConfigsSmsSmsConfigUuidPut(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      // Refresh only this channel's detail; the list is invalidated once by the
      // modal after the whole save settles (see notifications modal handleSubmit).
      queryClient.invalidateQueries({ queryKey: notificationKeys.channel('sms', variables.id) });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
