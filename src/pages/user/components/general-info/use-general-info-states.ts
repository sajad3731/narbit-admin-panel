import { useUserKyc } from '@/domains/user/hooks/useUserKyc';
import type { MappedUser } from '@/domains/user/mappers/user.mapper';
import { useKybDetail } from '@/domains/verification/kyb/hooks/useKybDetail';
import { useReducer } from 'react';

type ModalType = 'level' | 'twoFA' | 'status' | 'legalInfo';

type ModalState = {
  [K in ModalType]: boolean;
};

type ModalAction =
  { type: 'OPEN'; modal: ModalType } | { type: 'CLOSE'; modal: ModalType } | { type: 'CLOSE_ALL' };

const initialState: ModalState = {
  level: false,
  twoFA: false,
  status: false,
  legalInfo: false,
};

interface useManageGeneralInfoStatesProps {
  user?: MappedUser;
}
export const useManageGeneralInfoStates = ({ user }: useManageGeneralInfoStatesProps) => {
  const [modals, setModals] = useReducer(modalReducer, initialState);

  function modalReducer(state: ModalState, action: ModalAction): ModalState {
    switch (action.type) {
      case 'OPEN':
        return { ...state, [action.modal]: true };
      case 'CLOSE':
        return { ...state, [action.modal]: false };
      case 'CLOSE_ALL':
        return initialState;
      default:
        return state;
    }
  }

  const { data: userKycData, isFetching: userKycDataLoading } = useUserKyc(user?.id);

  const { data: legalInfo, isLoading: legalInfoLoading } = useKybDetail(user?.legal_identity_uuid);

  const showKycSection =
    userKycDataLoading ||
    userKycData?.national_card_file?.url ||
    userKycData?.consent_document_file?.url;

  return {
    modals,
    setModals,
    showKycSection,
    userKycData,
    userKycDataLoading,
    legalInfo,
    legalInfoLoading,
  };
};
