import { useReducer } from 'react';

export type EditorState =
  | { mode: 'idle' }
  | { mode: 'creating' }
  | { mode: 'editing'; featureId: string }
  | { mode: 'flagging'; featureId: string };

type EditorAction =
  | { type: 'RESET' }
  | { type: 'CREATE' }
  | { type: 'EDIT'; id: string }
  | { type: 'FLAG'; id: string };

function reducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'RESET':
      return { mode: 'idle' };

    case 'CREATE':
      return { mode: 'creating' };

    case 'EDIT':
      return { mode: 'editing', featureId: action.id };

    case 'FLAG':
      return { mode: 'flagging', featureId: action.id };

    default:
      return state;
  }
}

export const useFeatureReducer = () => useReducer(reducer, { mode: 'idle' });
