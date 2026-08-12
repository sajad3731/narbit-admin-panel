import { useState, type FC } from 'react';

import { Box, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { CryptoDeposit } from './deposit';
import { CryptoWithdraw } from './withdraw';

// ------------------------------------------------------------ //

type TABS_TYPE = 'DEPOSIT' | 'WITHDRAW';

interface CryptoDepositWithdrawProps {}

const CryptoDepositWithdraw: FC<CryptoDepositWithdrawProps> = () => {
  // =============== STATE =============== //
  const [selectedTab, setSelectedTab] = useState<TABS_TYPE>('WITHDRAW');

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');

  const tabs: Record<TABS_TYPE, FC> = {
    DEPOSIT: CryptoDeposit,
    WITHDRAW: CryptoWithdraw,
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
      <Typography variant="h4">{t('crypto-deposit-withdraw')}</Typography>
      <Box>
        <Tabs
          value={selectedTab}
          variant="fullWidth"
          scrollButtons="auto"
          sx={{ borderBottom: 0.5, borderColor: 'divider' }}
        >
          <Tab
            onClick={() => {
              setSelectedTab('DEPOSIT');
            }}
            value="DEPOSIT"
            label={t('crypto-deposit')}
          />
          <Tab
            onClick={() => {
              setSelectedTab('WITHDRAW');
            }}
            value="WITHDRAW"
            label={t('crypto-withdraw')}
          />
        </Tabs>
      </Box>
      <Paper>
        <TabContent />
      </Paper>
    </Stack>
  );
};

export default CryptoDepositWithdraw;
