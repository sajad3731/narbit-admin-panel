import type { TabsOwnProps } from '@mui/material';

import { type FC, useState } from 'react';

import { Box, Tab, Tabs, Stack, Paper, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

type TABS_TYPE = 'WITHDRAW' | 'DEPOSIT';

interface KycLimitationCardProps {
  mode?: 'EDIT' | null;
  title?: string;
  deposit?: React.ReactNode;
  withdraw?: React.ReactNode;
}

export const KycLimitationCard: FC<KycLimitationCardProps> = ({
  title,
  deposit,
  withdraw,
  mode,
}) => {
  const [selectedTab, setSelectedTab] = useState<TABS_TYPE>('DEPOSIT');
  const { t } = useTranslate('common');

  const handleChange: TabsOwnProps['onChange'] = (_, newValue) => setSelectedTab(newValue);

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction="column"
        sx={{
          width: '100%',
          rowGap: 3,
        }}
      >
        <Typography
          variant="body1"
          sx={{
            fontWeight: 'bold',
          }}
        >
          {title}
        </Typography>
        <Box>
          <Tabs
            value={selectedTab}
            onChange={handleChange}
            variant="fullWidth"
            scrollButtons="auto"
            sx={{ borderBottom: 0.5, borderColor: 'divider' }}
          >
            <Tab value="DEPOSIT" label={t('deposits')} />
            <Tab value="WITHDRAW" label={t('withdrawals')} />
          </Tabs>
        </Box>

        <Box sx={{ display: selectedTab === 'DEPOSIT' ? 'block' : 'none' }}>{deposit}</Box>
        <Box sx={{ display: selectedTab === 'WITHDRAW' ? 'block' : 'none' }}>{withdraw}</Box>
      </Stack>
    </Paper>
  );
};
