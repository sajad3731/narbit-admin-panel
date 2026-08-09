import { type FC } from 'react';

import { Box, Stack, Tab, Tabs, Typography, useMediaQuery, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';
import AppConfigs from './app';
import { FiatConfigs } from './fiat';
import KycLimitationConfigs from './kyc';
import MarketsConfigs from './markets';
import NetworkAndCryptocurrencyConfigs from './network-currencies';
import { PlatformBankAccountConfigs } from './platform-bank-accounts';

// ------------------------------------------------------------ //

type TABS_TYPE =
  'APP' | 'MARKETS' | 'DEPOSIT_WITHDRAW' | 'KYC' | 'PLATFORM_BANK_ACCOUNT' | 'NETWORK_CURRENCIES';

interface ConfigsProps {
  selectedTab: TABS_TYPE;
}

const Configs: FC<ConfigsProps> = ({ selectedTab }) => {
  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { push } = useRouter();

  const tabs: Record<TABS_TYPE, FC> = {
    APP: AppConfigs,
    MARKETS: MarketsConfigs,
    DEPOSIT_WITHDRAW: FiatConfigs,
    KYC: KycLimitationConfigs,
    PLATFORM_BANK_ACCOUNT: PlatformBankAccountConfigs,
    NETWORK_CURRENCIES: NetworkAndCryptocurrencyConfigs,
  };

  const TabContent: FC = tabs[selectedTab];

  return (
    <Stack
      direction="column"
      sx={{
        width: '100%',
        rowGap: 3,
        my: 3,
      }}
    >
      <Typography variant="h4">{t('configs')}</Typography>
      <Box>
        <Tabs
          value={selectedTab}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons="auto"
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          <Tab onClick={() => push(paths.configs.appVersions)} value="APP" label={t('app')} />
          <Tab
            onClick={() => push(paths.configs.markets.root)}
            value="MARKETS"
            label={t('markets')}
          />
          <Tab
            onClick={() => push(paths.configs.fiatConfig)}
            value="DEPOSIT_WITHDRAW"
            label={t('deposits-and-withdrawals')}
          />
          <Tab onClick={() => push(paths.configs.kycLimitations)} value="KYC" label={t('kyc')} />
          <Tab
            onClick={() => push(paths.configs.platformBankAccounts)}
            value="PLATFORM_BANK_ACCOUNT"
            label={t('platform-bank-accounts')}
          />
          <Tab
            onClick={() => push(paths.configs.networks)}
            value="NETWORK_CURRENCIES"
            label={t('network-and-cryptocurrencies')}
          />
        </Tabs>
      </Box>
      <TabContent />
    </Stack>
  );
};

export default Configs;
