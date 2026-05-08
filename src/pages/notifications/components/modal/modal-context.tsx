import type { ReactNode } from 'react';
import type { TabKey, TabController } from 'src/types/tab-controller.types';
import type {
  NotificationModalState,
  NotificationSubmitSummary,
} from 'src/types/notification-config.types';

import React, { useState, useContext, useCallback, createContext } from 'react';

type NotificationConfigContextValue = {
  state: NotificationModalState;
  setActiveTab: (tab: TabKey) => void;
  registerTab: (tab: TabKey, controller: TabController) => void;
  unregisterTab: (tab: TabKey) => void;
  getTabController: (tab: TabKey) => TabController | undefined;
  getAllTabControllers: () => TabController[];
  setMainSubmitting: (submitting: boolean) => void;
  setSubmitSummary: (summary: NotificationSubmitSummary | undefined) => void;
};

const NotificationConfigContext = createContext<NotificationConfigContextValue | undefined>(
  undefined
);

export const useNotificationConfigContext = () => {
  const context = useContext(NotificationConfigContext);
  if (!context) {
    throw new Error('useNotificationConfigContext must be used within NotificationConfigProvider');
  }
  return context;
};

type Props = {
  children: ReactNode;
};

export const NotificationConfigProvider: React.FC<Props> = ({ children }) => {
  const [state, setState] = useState<NotificationModalState>({
    activeTab: 'EMAIL',
    tabs: {
      SMS: { dirty: false, empty: true },
      EMAIL: { dirty: false, empty: true },
      APP_PUSH: { dirty: false, empty: true },
      WEB_PUSH: { dirty: false, empty: true },
    },
    mainSubmitting: false,
    submitSummary: undefined,
  });

  const [tabControllers] = useState<Map<TabKey, TabController>>(new Map());

  const setActiveTab = useCallback((tab: TabKey) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  }, []);

  const registerTab = useCallback(
    (tab: TabKey, controller: TabController) => {
      tabControllers.set(tab, controller);
    },
    [tabControllers]
  );

  const unregisterTab = useCallback(
    (tab: TabKey) => {
      tabControllers.delete(tab);
    },
    [tabControllers]
  );

  const getTabController = useCallback((tab: TabKey) => tabControllers.get(tab), [tabControllers]);

  const getAllTabControllers = useCallback(
    () => Array.from(tabControllers.values()),
    [tabControllers]
  );

  const setMainSubmitting = useCallback((submitting: boolean) => {
    setState((prev) => ({ ...prev, mainSubmitting: submitting }));
  }, []);

  const setSubmitSummary = useCallback((summary: NotificationSubmitSummary | undefined) => {
    setState((prev) => ({ ...prev, submitSummary: summary }));
  }, []);

  const value: NotificationConfigContextValue = {
    state,
    setActiveTab,
    registerTab,
    unregisterTab,
    getTabController,
    getAllTabControllers,
    setMainSubmitting,
    setSubmitSummary,
  };

  return (
    <NotificationConfigContext.Provider value={value}>
      {children}
    </NotificationConfigContext.Provider>
  );
};
