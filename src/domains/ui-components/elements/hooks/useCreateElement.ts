import { useMutation } from '@tanstack/react-query';

import { createUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost } from 'src/api/generated/api';

import { mapCreateElementInput } from '../mappers/create-element.mapper';

export const useCreateElement = (onSuccess?: () => void) => {
  const mutation = useMutation({
    mutationKey: ['createUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost'],
    mutationFn: async ({ rawData, signal }: { rawData: any; signal?: AbortSignal }) => {
      const { id, ...data } = mapCreateElementInput(rawData);

      return createUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost(
        id,
        data,
        signal
      );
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
