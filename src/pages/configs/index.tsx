import type { TabsOwnProps } from '@mui/material';

import { type FC, useState } from 'react';

import { Box, Tab, Tabs, Stack, Paper, useTheme, Typography, useMediaQuery } from '@mui/material';

import { useTranslate } from 'src/locales';

import MarketsConfig from './markets';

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
    GENERAL: MarketsConfig,
    CARD_TO_CARD: CardToCard,
    RIAL_WITHDRAWAL: RialWithdrawal,
    CRYPTO_WITHDRAWAL: AccountToAccount,
  };

  const TabContent: FC = tabs[selectedTab];

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Typography variant="h4">{t('financial-management')}</Typography>
      <Box>
        <Tabs
          value={selectedTab}
          onChange={handleChange}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons="auto"
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          <Tab value="ACCOUNT_TO_ACCOUNT" label={t('account-to-account')} />
          <Tab value="CARD_TO_CARD" label={t('card-to-card')} />
          <Tab value="RIAL_WITHDRAWAL" label={t('rial-withdrawal')} />
          <Tab value="CRYPTO_WITHDRAWAL" label={t('crypto-withdrawal')} />
        </Tabs>
      </Box>
      <Paper>
        <TabContent />
      </Paper>
    </Stack>
  );
};

export default Configs;
