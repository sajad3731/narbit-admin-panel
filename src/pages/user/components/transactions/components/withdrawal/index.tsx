import type { FC } from 'react';

import { EmptyContent } from '@/components/empty-content';

import { useGuardedTabs } from '@/hooks/use-guarded-tabs';
import { useTabParam } from '@/hooks/use-tab-param';

import { TRANSACTIONS_PARAM, WITHDRAWAL_SEGMENTS, type WithdrawalSegment } from '../../constants';
import { InternalTransfers } from '../internal-transfers';
import { SegmentedTabs } from '../segmented-tabs';
import { CryptocurrencyWithdrawal } from './cryptocurrency-withdrawal';
import { TomanWithdrawal } from './toman-withdrawal';

// ----------------------------------------------------------------------

/** The «برداشت» side: everything that debits the user's wallet. */
export const Withdrawal: FC = () => {
  const [segment, setSegment] = useTabParam(
    'TOMAN' satisfies WithdrawalSegment,
    TRANSACTIONS_PARAM.SEGMENT
  );

  const { tabs, activeTab } = useGuardedTabs(WITHDRAWAL_SEGMENTS, segment);

  if (!activeTab) return <EmptyContent title="no-access-section" />;

  const segments = <SegmentedTabs options={tabs} value={activeTab} onChange={setSegment} />;

  if (activeTab === 'CRYPTOCURRENCY') return <CryptocurrencyWithdrawal segments={segments} />;

  // What this user sent to another account.
  if (activeTab === 'INTERNAL_TRANSFER')
    return <InternalTransfers direction="SENT" segments={segments} />;

  return <TomanWithdrawal segments={segments} />;
};
