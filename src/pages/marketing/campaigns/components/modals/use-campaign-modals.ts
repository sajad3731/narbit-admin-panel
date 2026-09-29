import type { MappedCampaign } from '@/domains/marketing/mappers/search-campaigns.mapper';
import { useReducer } from 'react';

export type ModalView = 'CREATE' | 'EDIT' | 'ADD_USER' | 'SHOW_USER_LIST';

type ModalState = {
  view: ModalView | null;
  row: MappedCampaign | null;
};

type ModalAction =
  { type: 'OPEN'; view: ModalView; row?: MappedCampaign | null } | { type: 'CLOSE' };

type ModalReducer = (state: ModalState, action: ModalAction) => ModalState;

const initialState: ModalState = {
  view: null,
  row: null,
};

const modalReducer: ModalReducer = (state, action) => {
  if (action.type === 'OPEN') {
    return {
      ...state,
      view: action.view,
      row: action.row !== undefined ? action.row : state.row,
    };
  } else {
    return initialState;
  }
};

export function useModalManager() {
  const [state, dispatch] = useReducer(modalReducer, initialState);

  const open = (view: ModalView, row?: MappedCampaign | null) => {
    dispatch({ type: 'OPEN', view, row });
  };

  const close = () => dispatch({ type: 'CLOSE' });

  return { state, open, close };
}
