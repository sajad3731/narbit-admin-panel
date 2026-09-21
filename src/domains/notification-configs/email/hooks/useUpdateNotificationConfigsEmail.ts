import type { UseMutationOptions } from '@tanstack/react-query';
import type { EmailConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { notificationUpdateEmailConfig } from '@/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import { withSupportedEmailFields } from '../email-template';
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
) => {
  const queryClient = useQueryClient();

  return useMutation<
    EmailConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsEmailInput,
    unknown
  >({
    mutationKey: ['notificationUpdateEmailConfig'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsEmailInput) => {
      const { id, ...data } = mapUpdateNotificationConfigsEmailInput(rawData);
      // Template fields are prepared but withheld until the DTO carries them.
      return notificationUpdateEmailConfig(id, withSupportedEmailFields(data), signal);
    },
    onSuccess: (data, variables, context) => {
      // Refresh only this channel's detail; the list is invalidated once by the
      // modal after the whole save settles (see notifications modal handleSubmit).
      queryClient.invalidateQueries({ queryKey: notificationKeys.channel('email', variables.id) });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
