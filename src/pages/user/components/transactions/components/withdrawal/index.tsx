import type { FC } from 'react';

import { useState } from 'react';

import { EmptyContent } from '@/components/empty-content';

import { useGuardedTabs } from '@/hooks/use-guarded-tabs';

import { WITHDRAWAL_SEGMENTS, type WithdrawalSegment } from '../../constants';
import { SegmentedTabs } from '../segmented-tabs';
import { CryptocurrencyWithdrawal } from './cryptocurrency-withdrawal';
import { TomanWithdrawal } from './toman-withdrawal';

// ----------------------------------------------------------------------

/** The «برداشت» side: everything that debits the user's wallet. */
export const Withdrawal: FC = () => {
  const [segment, setSegment] = useState<WithdrawalSegment>('TOMAN');

  const { tabs, activeTab } = useGuardedTabs(WITHDRAWAL_SEGMENTS, segment);

  if (!activeTab) return <EmptyContent title="no-access-section" />;

  const segments = <SegmentedTabs options={tabs} value={activeTab} onChange={setSegment} />;

  if (activeTab === 'CRYPTOCURRENCY') return <CryptocurrencyWithdrawal segments={segments} />;

  return <TomanWithdrawal segments={segments} />;
};
