import { useMutation } from '@tanstack/react-query';

import { updateUiElementApiV1AdminUiElementsUiElementUuidPut } from 'src/api/generated/api';

import { mapUpdateElementInput } from '../mappers/update-element.mapper';

export const useUpdateElement = (onSuccess?: () => void) => {
  const mutation = useMutation({
    mutationKey: ['updateUiElementApiV1AdminUiElementsUiElementUuidPut'],
    mutationFn: async ({ rawData, signal }: { rawData: any; signal?: AbortSignal }) => {
      const { id, ...data } = mapUpdateElementInput(rawData);

      return updateUiElementApiV1AdminUiElementsUiElementUuidPut(id, data, signal);
    },
    onSuccess: () => {
      onSuccess?.();
    },
  });

  const mutateAsync = (rawData: any, signal?: AbortSignal) =>
    mutation.mutateAsync({ rawData, signal });

  return {
    mutateAsync,
    isPending: mutation.isPending,
  };
};
