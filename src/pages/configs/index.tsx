import type { TabsOwnProps } from '@mui/material';

import { type FC, useState } from 'react';

import { Box, Tab, Tabs, Stack, useTheme, Typography, useMediaQuery } from '@mui/material';

import { useTranslate } from 'src/locales';

import MarketsConfigs from './markets';
import KycLimitationConfigs from './kyc';

// ------------------------------------------------------------ //

type TABS_TYPE =
  | 'GENERAL'
  | 'MARKETS'
  | 'DEPOSIT_WITHDRAW'
  | 'KYC'
  | 'TRADES'
  | 'NETWORK_CRYPTOCURRENCIES';

const Configs: FC = () => {
  // =============== STATES =============== //
  const [selectedTab, setSelectedTab] = useState<TABS_TYPE>('MARKETS');

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleChange: TabsOwnProps['onChange'] = (_, newValue) => setSelectedTab(newValue);

  const tabs: Record<TABS_TYPE, FC> = {
    GENERAL: MarketsConfigs,
    MARKETS: MarketsConfigs,
    DEPOSIT_WITHDRAW: MarketsConfigs,
    KYC: KycLimitationConfigs,
    TRADES: MarketsConfigs,
    NETWORK_CRYPTOCURRENCIES: MarketsConfigs,
  };

  const TabContent: FC = tabs[selectedTab];

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Typography variant="h4">{t('configs')}</Typography>
      <Box>
        <Tabs
          value={selectedTab}
          onChange={handleChange}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons="auto"
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          <Tab value="GENERAL" label={t('general')} disabled />
          <Tab value="MARKETS" label={t('markets')} />
          <Tab value="DEPOSIT_WITHDRAW" label={t('deposits-and-withdrawals')} disabled />
          <Tab value="KYC" label={t('kyc')} />
          <Tab value="TRADES" label={t('trades')} disabled />
          <Tab
            value="NETWORK_CRYPTOCURRENCIES"
            label={t('network-and-cryptocurrencies')}
            disabled
          />
        </Tabs>
      </Box>
      <TabContent />
    </Stack>
  );
};

export default Configs;
