import type { AssignIdentifiedDepositRestInputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { fiatAssignIdentifiedDeposit } from '@/api/generated/api';

import { invalidateAfterIdentifiedDepositChange } from './internal-invalidations';

export type AssignIdentifiedDepositVariables = AssignIdentifiedDepositRestInputDTOV1 & {
  id: string;
};

export const useAssignIdentifiedDeposit = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['fiatAssignIdentifiedDeposit'],
    mutationFn: ({ id, ...body }: AssignIdentifiedDepositVariables) =>
      fiatAssignIdentifiedDeposit(id, body),
    onSuccess: () => invalidateAfterIdentifiedDepositChange(queryClient),
  });
};
