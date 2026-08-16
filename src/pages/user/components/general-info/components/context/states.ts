import { useUser } from '@/domains/user/hooks/useUser';
import { useUserKyc } from '@/domains/user/hooks/useUserKyc';
import { useKybDetail } from '@/domains/verification/kyb/hooks/useKybDetail';
import { useLegalDocuments } from '@/domains/verification/kyb/hooks/useLegalDocuments';
import { useParams } from '@/routes/hooks';
import { useReducer } from 'react';
import { generalInfoModalsReducer, generalInfoReducerInitialData } from './reducer';

export const useManageGeneralInfoStates = () => {
  const { id: userId } = useParams();

  const [modals, setModals] = useReducer(generalInfoModalsReducer, generalInfoReducerInitialData);

  const { data: user, isLoading: userLoading } = useUser(userId);

  const { data: userKycData, isFetching: userKycDataLoading } = useUserKyc(userId);

  const { data: legalInfo, isLoading: legalInfoLoading } = useKybDetail(user?.legal_identity_uuid);

  const { data: legalDocuments, isLoading: legalDocumentsLoading } = useLegalDocuments(
    user?.legal_identity_uuid
  );

  return {
    modals,
    setModals,
    userKycData,
    userKycDataLoading,
    legalInfo,
    legalInfoLoading,
    user,
    userLoading,
    legalDocuments,
    legalDocumentsLoading,
  };
};
