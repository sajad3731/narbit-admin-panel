import { useQueryClient } from '@tanstack/react-query';

import { useFiatRefreshPlatformBankAccountBalance } from '@/api/generated/api';

// Fetches one account's balance live from its provider. The backend writes the
// result to the shared cache the total reads from, so the total is refetched
// rather than patched locally.
export const useRefreshPlatformBankAccountBalance = () => {
  const queryClient = useQueryClient();
  return useFiatRefreshPlatformBankAccountBalance({
    mutation: {
      onSuccess: () =>
        queryClient.invalidateQueries({ queryKey: ['platform-bank-accounts', 'total-balance'] }),
    },
  });
};
