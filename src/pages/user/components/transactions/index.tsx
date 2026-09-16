import type { TabsOwnProps } from '@mui/material';
import type { FC } from 'react';

import { useState } from 'react';

import { Paper, Tab, Tabs } from '@mui/material';

import { useTranslate } from '@/locales';

import { EmptyContent } from '@/components/empty-content';

import { useGuardedTabs } from '@/hooks/use-guarded-tabs';

import { Deposit } from './components/deposit';
import { InternalTransfer } from './components/internal-transfer';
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

  const { tabs, activeTab } = useGuardedTabs(TRANSACTION_DIRECTIONS, direction);

  const handleChange: TabsOwnProps['onChange'] = (_event, value: TransactionDirection) => {
    setDirection(value);
  };

  if (!activeTab)
    return (
      <Paper className="ss02">
        <EmptyContent title="no-access-section" />
      </Paper>
    );

  const renderSelectedTab = () => {
    switch (activeTab) {
      case 'DEPOSIT':
        return <Deposit />;
      case 'WITHDRAWAL':
        return <Withdrawal />;
      case 'INTERNAL_TRANSFER':
        return <InternalTransfer />;

      default:
        // eslint-disable-next-line react/jsx-no-useless-fragment
        return <></>;
    }
  };

  return (
    <Paper className="ss02">
      <Tabs
        value={activeTab}
        onChange={handleChange}
        variant="fullWidth"
        aria-label={t('tabs')}
        sx={{
          direction: 'ltr',
          borderBottom: 0.5,
          borderColor: ({ palette }) => palette.action.disabled,
        }}
      >
        {tabs.map(({ value, label }) => (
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
      {renderSelectedTab()}
    </Paper>
  );
};
