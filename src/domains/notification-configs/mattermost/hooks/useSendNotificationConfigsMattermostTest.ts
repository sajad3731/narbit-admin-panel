import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation } from '@tanstack/react-query';

import { notificationSendMattermostConfigTest } from '@/api/generated/api';

type OnSuccessCallback = (data: void, variables: string, context: unknown) => void;

type UseSendNotificationConfigsMattermostTestOptions = Omit<
  UseMutationOptions<void, any, string, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Posts a test message through a saved Mattermost config — the only way to tell
 * whether a webhook still works, since the url itself never comes back from the
 * API. It takes the config's own uuid, so it is only available once saved.
 */
export const useSendNotificationConfigsMattermostTest = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseSendNotificationConfigsMattermostTestOptions
) =>
  useMutation<void, any, string, unknown>({
    mutationKey: ['notificationSendMattermostConfigTest'],
    mutationFn: (id: string) => notificationSendMattermostConfigTest(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
