import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation } from '@tanstack/react-query';

import { notificationSendTelegramConfigTest } from '@/api/generated/api';

type OnSuccessCallback = (data: void, variables: string, context: unknown) => void;

type UseSendNotificationConfigsTelegramTestOptions = Omit<
  UseMutationOptions<void, any, string, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Posts a test message through a saved Telegram config — the way to tell whether
 * the bot can still reach the chat. It takes the config's own uuid, so it is only
 * available once saved.
 */
export const useSendNotificationConfigsTelegramTest = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseSendNotificationConfigsTelegramTestOptions
) =>
  useMutation<void, any, string, unknown>({
    mutationKey: ['notificationSendTelegramConfigTest'],
    mutationFn: (id: string) => notificationSendTelegramConfigTest(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
