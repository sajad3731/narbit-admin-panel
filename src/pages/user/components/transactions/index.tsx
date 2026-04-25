import type { TabsOwnProps } from '@mui/material';

import { type FC, useState } from 'react';

import { Tab, Tabs, Paper, useTheme, useMediaQuery } from '@mui/material';

import { useTranslate } from 'src/locales';

import { TomanDeposit } from './components/toman-deposit';
import { TomanWithdrawal } from './components/toman-withdrawal';
import { CryptocurrencyDeposit } from './components/cryptocurrency-deposit';
import { CryptocurrencyWithdrawal } from './components/cryptocurrency-withdrawal';

const a11yProps = (index: number) => ({
  id: `full-width-tab-${index}`,
  'aria-controls': `full-width-tabpanel-${index}`,
});

export const Transactions: FC = () => {
  const [value, setValue] = useState(0);

  const { t } = useTranslate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleChange: TabsOwnProps['onChange'] = (event, newValue) => {
    setValue(newValue);
  };

  const tabs = [
    { label: t('toman-deposit'), content: <TomanDeposit /> },
    { label: t('toman-withdrawal'), content: <TomanWithdrawal /> },
    { label: t('cryptocurrency-deposit'), content: <CryptocurrencyDeposit /> },
    { label: t('cryptocurrency-withdrawal'), content: <CryptocurrencyWithdrawal /> },
  ];

  return (
    <Paper
      // TODO: need to apply "ss02" class dynamically due to cover font family changes
      className="ss02"
    >
      <Tabs
        value={value}
        onChange={handleChange}
        variant={isMobile ? 'scrollable' : 'fullWidth'}
        scrollButtons="auto"
        allowScrollButtonsMobile
        aria-label="scrollable tabs"
        sx={{
          direction: 'ltr',
          '.MuiTabs-scrollButtons.Mui-disabled': {
            opacity: 0.3,
          },
          borderBottom: 0.5,
          borderColor: ({ palette }) => palette.action.disabled,
          marginBottom: 3,
        }}
      >
        {tabs.map((item, index) => (
          <Tab
            key={index}
            label={item.label}
            sx={{ fontFamily: 'inherit' }}
            {...a11yProps(index)}
          />
        ))}
      </Tabs>
      {tabs[value].content}
    </Paper>
  );
};
