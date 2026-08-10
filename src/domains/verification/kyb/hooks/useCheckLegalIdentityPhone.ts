import type { UseMutationOptions } from '@tanstack/react-query';
import type { CheckPhoneRestInputDTOV1 } from '@/api/generated/api';

import { useMutation } from '@tanstack/react-query';

import { userCheckLegalIdentityPhone } from '@/api/generated/api';
import { addPhoneCountryPrefix } from '@/utils/number';

export interface MappedCheckLegalIdentityPhoneInput extends CheckPhoneRestInputDTOV1 {
  id: string;
}

type OnSuccessCallback = (
  data: unknown,
  variables: MappedCheckLegalIdentityPhoneInput,
  context: unknown
) => void;

type UseCheckLegalIdentityPhoneOptions = Omit<
  UseMutationOptions<unknown, any, MappedCheckLegalIdentityPhoneInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Verifies that the phone the admin collected on the call belongs to the legal
 * identity. Pure check — nothing is persisted, so no cache is invalidated.
 */
export const useCheckLegalIdentityPhone = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCheckLegalIdentityPhoneOptions
) =>
  useMutation<unknown, any, MappedCheckLegalIdentityPhoneInput, unknown>({
    mutationKey: ['userCheckLegalIdentityPhone'],
    mutationFn: ({ id, phone_number }: MappedCheckLegalIdentityPhoneInput) =>
      // The form holds the local `09…` form; the API wants `+98…`.
      userCheckLegalIdentityPhone(
        id,
        { phone_number: addPhoneCountryPrefix(phone_number) ?? phone_number },
        signal
      ),
    onSuccess,
    ...options,
  });
