import type { UseMutationOptions } from '@tanstack/react-query';
import type { ContentFileOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contentUpdateContentFile } from '@/api/generated/api';

import {
  mapUpdateContentFileInput,
  type MappedUpdateContentFileInput,
} from '../mappers/update-content-file.mapper';

type OnSuccessCallback = (
  data: ContentFileOutputDTOV1,
  variables: MappedUpdateContentFileInput,
  context: unknown
) => void;

type UseUpdateContentFileOptions = Omit<
  UseMutationOptions<ContentFileOutputDTOV1, any, MappedUpdateContentFileInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateContentFile = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateContentFileOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<ContentFileOutputDTOV1, any, MappedUpdateContentFileInput, unknown>({
    mutationKey: ['contentUpdateContentFile'],
    mutationFn: (rawData: MappedUpdateContentFileInput) => {
      const { id, ...data } = mapUpdateContentFileInput(rawData);
      return contentUpdateContentFile(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-files'] });
    },
    ...options,
  });
};
