import type { FC, ReactNode } from 'react';
import type { TabController } from 'src/types/tab-controller.types';
import type { TabKey, NotificationModalState } from 'src/types/notification-config.types';

import { useRef, useState, useContext, createContext } from 'react';

type NotificationConfigContextValue = {
  state: NotificationModalState;
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  registerTab: (tab: TabKey, controller: TabController) => void;
  unregisterTab: (tab: TabKey) => void;
  getTabController: (tab: TabKey) => TabController | undefined;
  getAllTabControllers: () => Map<TabKey, TabController>;
  setMainSubmitting: (submitting: boolean) => void;
};

const NotificationConfigContext = createContext<NotificationConfigContextValue | undefined>(
  undefined
);

export const NotificationConfigProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<NotificationModalState>({
    activeTab: 'email',
    tabs: {
      sms: { touched: false, dirty: false, valid: false, submitting: false },
      email: { touched: false, dirty: false, valid: false, submitting: false },
      appNotification: { touched: false, dirty: false, valid: false, submitting: false },
      webNotification: { touched: false, dirty: false, valid: false, submitting: false },
    },
    mainSubmitting: false,
  });

  const controllersRef = useRef<Map<TabKey, TabController>>(new Map());

  const setActiveTab = (tab: TabKey) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  };

  const registerTab = (tab: TabKey, controller: TabController) => {
    controllersRef.current.set(tab, controller);
  };

  const unregisterTab = (tab: TabKey) => {
    controllersRef.current.delete(tab);
  };

  const getTabController = (tab: TabKey) => controllersRef.current.get(tab);

  const getAllTabControllers = () => controllersRef.current;

  const setMainSubmitting = (submitting: boolean) => {
    setState((prev) => ({
      ...prev,
      mainSubmitting: submitting,
    }));
  };

  return (
    <NotificationConfigContext.Provider
      value={{
        state,
        activeTab: state.activeTab,
        setActiveTab,
        registerTab,
        unregisterTab,
        getTabController,
        getAllTabControllers,
        setMainSubmitting,
      }}
    >
      {children}
    </NotificationConfigContext.Provider>
  );
};

export const useNotificationConfigContext = () => {
  const ctx = useContext(NotificationConfigContext);
  if (!ctx) {
    throw new Error('useNotificationConfigContext must be used within NotificationConfigProvider');
  }
  return ctx;
};
