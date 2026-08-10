export type ModalType = 'level' | 'twoFA' | 'status' | 'legalInfo';

export type ModalState = {
  [K in ModalType]: boolean;
};

export type ModalAction =
  { type: 'OPEN'; modal: ModalType } | { type: 'CLOSE'; modal: ModalType } | { type: 'CLOSE_ALL' };

export const generalInfoModalsReducer = (state: ModalState, action: ModalAction): ModalState => {
  switch (action.type) {
    case 'OPEN':
      return { ...state, [action.modal]: true };
    case 'CLOSE':
      return { ...state, [action.modal]: false };
    case 'CLOSE_ALL':
      return generalInfoReducerInitialData;
    default:
      return state;
  }
};

export const generalInfoReducerInitialData: ModalState = {
  level: false,
  twoFA: false,
  status: false,
  legalInfo: false,
};
