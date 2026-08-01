import type { MappedSearchKyc } from '@/domains/verification/kyc/mappers/search-kyc.mapper';

import { useReducer } from 'react';

export type ModalType =
  | 'nationalCardReview'
  | 'nationalCardReject'
  | 'commitmentReview'
  | 'commitmentReject'
  | 'nationalCardView'
  | 'commitmentView';

type ModalState = {
  [K in ModalType]: boolean;
} & { row: MappedSearchKyc | null };

type ModalAction =
  | { type: 'OPEN'; modal: ModalType; row?: MappedSearchKyc | null }
  | { type: 'CLOSE'; modal: ModalType }
  | { type: 'CLOSE_ALL' };

const modalKeys: ModalType[] = [
  'nationalCardReview',
  'nationalCardReject',
  'commitmentReview',
  'commitmentReject',
  'nationalCardView',
  'commitmentView',
];

const initialState: ModalState = {
  ...Object.fromEntries(modalKeys.map((k) => [k, false])),
  row: null,
} as ModalState;

function modalReducer(state: ModalState, action: ModalAction): ModalState {
  switch (action.type) {
    case 'OPEN':
      // همه مدال‌ها رو ببند، فقط مدال درخواستی رو باز کن
      return {
        ...Object.fromEntries(modalKeys.map((k) => [k, false])),
        [action.modal]: true,
        row: action.row !== undefined ? action.row : state.row,
      } as ModalState;

    case 'CLOSE':
      // فقط مدال مشخص شده رو ببند، row رو حفظ کن
      return { ...state, [action.modal]: false };

    case 'CLOSE_ALL':
      // همه چیز رو ریست کن
      return initialState;

    default:
      return state;
  }
}

export function useModalManager() {
  const [state, dispatch] = useReducer(modalReducer, initialState);

  const open = (modal: ModalType, row?: MappedSearchKyc | null) => {
    dispatch({ type: 'OPEN', modal, row });
  };

  const close = (modal: ModalType) => {
    dispatch({ type: 'CLOSE', modal });
  };

  const closeAll = () => {
    dispatch({ type: 'CLOSE_ALL' });
  };

  return { state, open, close, closeAll };
}
