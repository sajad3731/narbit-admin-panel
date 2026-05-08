import type { UseMutationOptions } from '@tanstack/react-query';
import type { EmailConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { updateEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidPut } from 'src/api/generated/api';

import {
  mapUpdateNotificationConfigsEmailInput,
  type MappedUpdateNotificationConfigsEmailInput,
} from '../mappers/update-notification-configs-email.mapper';

type OnSuccessCallback = (
  data: EmailConfigOutputDTOV1,
  variables: MappedUpdateNotificationConfigsEmailInput,
  context: unknown
) => void;

type UseUpdateNotificationConfigsOptions = Omit<
  UseMutationOptions<
    EmailConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsEmailInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNotificationConfigsEmail = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNotificationConfigsOptions
) =>
  // const queryClient = useQueryClient();

  useMutation<EmailConfigOutputDTOV1, any, MappedUpdateNotificationConfigsEmailInput, unknown>({
    mutationKey: ['updateEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsEmailInput) => {
      const { id, ...data } = mapUpdateNotificationConfigsEmailInput(rawData);
      return updateEmailConfigApiV1AdminNotificationConfigsEmailEmailConfigUuidPut(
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
