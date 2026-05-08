import type { UseMutationOptions } from '@tanstack/react-query';
import type { EmailConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { createEmailConfigApiV1AdminNotificationConfigsEmailPost } from 'src/api/generated/api';

import {
  mapCreateNotificationConfigsEmailInput,
  type MappedCreateNotificationConfigsEmailInput,
} from '../mappers/create-notification-configs-email.mapper';

type OnSuccessCallback = (
  data: EmailConfigOutputDTOV1,
  variables: MappedCreateNotificationConfigsEmailInput,
  context: unknown
) => void;

type UseCreateNotificationConfigsOptions = Omit<
  UseMutationOptions<
    EmailConfigOutputDTOV1,
    any,
    MappedCreateNotificationConfigsEmailInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateNotificationConfigsEmail = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateNotificationConfigsOptions
) =>
  // const queryClient = useQueryClient();

  useMutation<EmailConfigOutputDTOV1, any, MappedCreateNotificationConfigsEmailInput, unknown>({
    mutationKey: ['createEmailConfigApiV1AdminNotificationConfigsEmailPost'],
    mutationFn: (rawData: MappedCreateNotificationConfigsEmailInput) => {
      const data = mapCreateNotificationConfigsEmailInput(rawData);
      return createEmailConfigApiV1AdminNotificationConfigsEmailPost(data, signal);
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
