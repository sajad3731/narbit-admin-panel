import { createContext, useContext } from 'react';
import { useManageGeneralInfoStates } from './states';

export const GeneralInfoContext = createContext<ReturnType<
  typeof useManageGeneralInfoStates
> | null>(null);

export const GeneralInfoContextProvider = ({ children }: { children: any }) => {
  const state = useManageGeneralInfoStates();

  return <GeneralInfoContext.Provider value={state}>{children}</GeneralInfoContext.Provider>;
};

export const useGeneralInfoContext = () => {
  const context = useContext(GeneralInfoContext);

  if (!context) {
    throw new Error('useGeneralInfoContext must be used within a GeneralInfoProvider');
  }

  return context;
};
