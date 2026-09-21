import type { UseMutationOptions } from '@tanstack/react-query';
import type { EmailConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { notificationCreateEmailConfig } from '@/api/generated/api';

import { withSupportedEmailFields } from '../email-template';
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
  useMutation<EmailConfigOutputDTOV1, any, MappedCreateNotificationConfigsEmailInput, unknown>({
    mutationKey: ['notificationCreateEmailConfig'],
    mutationFn: (rawData: MappedCreateNotificationConfigsEmailInput) => {
      const data = mapCreateNotificationConfigsEmailInput(rawData);
      // Template fields are prepared but withheld until the DTO carries them.
      return notificationCreateEmailConfig(withSupportedEmailFields(data), signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
