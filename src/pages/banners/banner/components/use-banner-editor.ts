import { useReducer } from 'react';
import type { FormValues } from '../schema';

export type GroupDraft = {
  title?: string | null;
  link?: string | null;
  order: FormValues['order'];
};

export type EditorState =
  | { mode: 'idle' }
  | { mode: 'draft'; draft: GroupDraft }
  | { mode: 'creating-group'; draft?: GroupDraft }
  | { mode: 'editing-group'; elementIds: string[]; draft: GroupDraft }
  | { mode: 'creating-element'; draft: GroupDraft }
  | { mode: 'editing-element'; elementId: string };

type EditorAction =
  | { type: 'reset' }
  | { type: 'openCreateGroup' }
  | { type: 'commitDraft'; draft: GroupDraft }
  | { type: 'editDraft' }
  | { type: 'startEditGroup'; elementIds: string[]; draft: GroupDraft }
  | { type: 'addElementToDraft' }
  | { type: 'startEditElement'; elementId: string }
  | { type: 'closeGroupModal' }
  | { type: 'closeElementModal' };

function reducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'reset':
      return { mode: 'idle' };

    case 'openCreateGroup':
      return { mode: 'creating-group' };

    case 'commitDraft':
      return { mode: 'draft', draft: action.draft };

    case 'editDraft':
      // reopen meta modal pre-populated with the current draft values
      return state.mode === 'draft' || state.mode === 'creating-element'
        ? { mode: 'creating-group', draft: state.draft }
        : state;

    case 'startEditGroup':
      return { mode: 'editing-group', elementIds: action.elementIds, draft: action.draft };

    case 'addElementToDraft':
      return state.mode === 'draft' ? { mode: 'creating-element', draft: state.draft } : state;

    case 'startEditElement':
      return { mode: 'editing-element', elementId: action.elementId };

    case 'closeElementModal':
      // closing element modal mid-draft returns to the draft card
      return state.mode === 'creating-element'
        ? { mode: 'draft', draft: state.draft }
        : { mode: 'idle' };

    case 'closeGroupModal':
      // closing the meta modal is ALWAYS allowed (fixes bug 3).
      // editing a server group -> idle. creating from scratch -> idle.
      return { mode: 'idle' };

    default:
      return state;
  }
}

export const useBannerEditor = () => useReducer(reducer, { mode: 'idle' });
