import type { UseMutationOptions } from '@tanstack/react-query';
import type {
  LegalDocumentType,
  BodyUserUploadLegalDocument,
  UploadLegalDocumentOutputDTOV1,
} from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userUploadLegalDocument } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';

export interface MappedUploadLegalDocumentInput extends BodyUserUploadLegalDocument {
  id: string;
  document_type: LegalDocumentType;
}

type OnSuccessCallback = (
  data: UploadLegalDocumentOutputDTOV1,
  variables: MappedUploadLegalDocumentInput,
  context: unknown
) => void;

type UseUploadLegalDocumentOptions = Omit<
  UseMutationOptions<UploadLegalDocumentOutputDTOV1, any, MappedUploadLegalDocumentInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

/**
 * Uploading a document type that already exists replaces the stored file, so
 * the documents dialog and the detail's uploaded-count both have to refresh.
 */
export const useUploadLegalDocument = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUploadLegalDocumentOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<UploadLegalDocumentOutputDTOV1, any, MappedUploadLegalDocumentInput, unknown>({
    mutationKey: ['userUploadLegalDocument'],
    mutationFn: ({ id, document_type, ...data }: MappedUploadLegalDocumentInput) =>
      userUploadLegalDocument(id, document_type, data, signal),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: kybKeys.documents(variables.id) });
      queryClient.invalidateQueries({ queryKey: kybKeys.detail(variables.id) });
      onSuccess?.(data, variables, context);
    },
    ...options,
  });
};
