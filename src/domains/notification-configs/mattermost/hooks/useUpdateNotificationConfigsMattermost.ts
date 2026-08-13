import type { UseMutationOptions } from '@tanstack/react-query';
import type { MattermostConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { notificationUpdateMattermostConfig } from '@/api/generated/api';

import { notificationKeys } from '../../notification-configs.keys';
import {
  mapUpdateNotificationConfigsMattermostInput,
  type MappedUpdateNotificationConfigsMattermostInput,
} from '../mappers/update-notification-configs-mattermost.mapper';

type OnSuccessCallback = (
  data: MattermostConfigOutputDTOV1,
  variables: MappedUpdateNotificationConfigsMattermostInput,
  context: unknown
) => void;

type UseUpdateNotificationConfigsMattermostOptions = Omit<
  UseMutationOptions<
    MattermostConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsMattermostInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNotificationConfigsMattermost = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNotificationConfigsMattermostOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<
    MattermostConfigOutputDTOV1,
    any,
    MappedUpdateNotificationConfigsMattermostInput,
    unknown
  >({
    mutationKey: ['notificationUpdateMattermostConfig'],
    mutationFn: (rawData: MappedUpdateNotificationConfigsMattermostInput) => {
      const { id, ...data } = mapUpdateNotificationConfigsMattermostInput(rawData);
      return notificationUpdateMattermostConfig(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      // Refresh only this channel's detail; the list is invalidated once by the
      // modal after the whole save settles (see notifications modal handleSubmit).
      queryClient.invalidateQueries({
        queryKey: notificationKeys.channel('mattermost', variables.id),
      });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
