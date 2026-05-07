import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { useState } from 'react';

export type TabType = 'SMS' | 'EMAIL' | 'APP_PUSH' | 'WEB_PUSH';

export const useModalManager = () => {
  const [selectedTab, setSelectedTab] = useState<TabType>('EMAIL');
  const [notifConfig, setNotifConfig] = useState<MappedSearchNotificationConfigs | null>(null);

  const initializer = (config: MappedSearchNotificationConfigs) => {
    setNotifConfig(config);
  };

  const close = () => {
    setSelectedTab('EMAIL');
    setNotifConfig(null);
  };

  const switchTab = (tab: TabType) => {
    setSelectedTab(tab);
  };

  return {
    initializer,
    close,
    switchTab,
    selectedTab,
    notifConfig,
  };
};
