import type { TabsOwnProps } from '@mui/material';
import type { FC } from 'react';

import { useState } from 'react';

import { Paper, Tab, Tabs } from '@mui/material';

import { useTranslate } from '@/locales';

import { Deposit } from './components/deposit';
import { Withdrawal } from './components/withdrawal';
import { TRANSACTION_DIRECTIONS, type TransactionDirection } from './constants';

// ----------------------------------------------------------------------

/**
 * The «تراکنش‌ها» tab of the user page. It picks a direction and nothing else —
 * each side owns its instruments, and each instrument fetches its own rows.
 */
export const Transactions: FC = () => {
  const [direction, setDirection] = useState<TransactionDirection>('DEPOSIT');

  const { t } = useTranslate('common');

  const handleChange: TabsOwnProps['onChange'] = (_event, value: TransactionDirection) => {
    setDirection(value);
  };

  return (
    <Paper className="ss02">
      <Tabs
        value={direction}
        onChange={handleChange}
        variant="fullWidth"
        aria-label={t('tabs')}
        sx={{
          direction: 'ltr',
          borderBottom: 0.5,
          borderColor: ({ palette }) => palette.action.disabled,
        }}
      >
        {TRANSACTION_DIRECTIONS.map(({ value, label }) => (
          <Tab
            key={value}
            value={value}
            label={t(label)}
            sx={{ fontFamily: 'inherit' }}
            id={`transactions-tab-${value}`}
            aria-controls={`transactions-tabpanel-${value}`}
          />
        ))}
      </Tabs>
      {direction === 'DEPOSIT' ? <Deposit /> : <Withdrawal />}
    </Paper>
  );
};
