import type { MappedSearchKyb } from '@/domains/verification/kyb/mappers/search-kyb.mapper';

import { useReducer } from 'react';

/**
 * The KYB flow is one dialog at a time plus a stacked confirmation:
 *
 *   - `view`      → the dialog in front: the request itself or its documents.
 *   - `rejecting` → the rejection-reason dialog, which **stacks on top** of the
 *                   request dialog instead of replacing it, so closing it drops
 *                   the admin back exactly where they were.
 *   - `row`       → the table row the flow was opened from. The step itself is
 *                   never stored: it is derived from the request's status, so a
 *                   reopened request always resumes where the backend says.
 */
export type ModalView = 'request' | 'documents';

type ModalState = {
  view: ModalView | null;
  rejecting: boolean;
  row: MappedSearchKyb | null;
};

type ModalAction =
  | { type: 'OPEN'; view: ModalView; row?: MappedSearchKyb | null }
  | { type: 'OPEN_REJECT' }
  | { type: 'CLOSE_REJECT' }
  | { type: 'CLOSE_ALL' };

const initialState: ModalState = {
  view: null,
  rejecting: false,
  row: null,
};

function modalReducer(state: ModalState, action: ModalAction): ModalState {
  switch (action.type) {
    case 'OPEN':
      return {
        ...state,
        view: action.view,
        row: action.row !== undefined ? action.row : state.row,
      };

    case 'OPEN_REJECT':
      return { ...state, rejecting: true };

    case 'CLOSE_REJECT':
      return { ...state, rejecting: false };

    case 'CLOSE_ALL':
      return initialState;

    default:
      return state;
  }
}

export function useModalManager() {
  const [state, dispatch] = useReducer(modalReducer, initialState);

  const open = (view: ModalView, row?: MappedSearchKyb | null) => {
    dispatch({ type: 'OPEN', view, row });
  };

  const openReject = () => dispatch({ type: 'OPEN_REJECT' });

  const closeReject = () => dispatch({ type: 'CLOSE_REJECT' });

  const closeAll = () => dispatch({ type: 'CLOSE_ALL' });

  return { state, open, openReject, closeReject, closeAll };
}
