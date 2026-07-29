import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type ContentFileOutputDTOV1, contentUploadContentFile } from '@/api/generated/api';

import {
  mapUploadContentFileInput,
  type MappedUploadContentFileInput,
} from '../mappers/upload-content-file.mapper';

type OnSuccessCallback = (
  data: ContentFileOutputDTOV1,
  variables: MappedUploadContentFileInput,
  context: unknown
) => void;

type UseUploadContentFileOptions = Omit<
  UseMutationOptions<ContentFileOutputDTOV1, any, MappedUploadContentFileInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUploadContentFile = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUploadContentFileOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<ContentFileOutputDTOV1, any, MappedUploadContentFileInput, unknown>({
    mutationKey: ['contentUploadContentFile'],
    mutationFn: (rawData: MappedUploadContentFileInput) =>
      contentUploadContentFile(mapUploadContentFileInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-files'] });
    },
    ...options,
  });
};
