import type { FC } from 'react';

import { EmptyContent } from '@/components/empty-content';

import { useGuardedTabs } from '@/hooks/use-guarded-tabs';
import { useTabParam } from '@/hooks/use-tab-param';

import {
  DEPOSIT_SEGMENTS,
  TRANSACTIONS_PARAM,
  TRANSACTIONS_PARAM_DEPENDENTS,
  type DepositSegment,
} from '../../constants';
import { SegmentedTabs } from '../segmented-tabs';
import { CryptocurrencyDeposit } from './cryptocurrency-deposit';
import { Rewards } from './rewards';
import { TomanDeposit } from './toman-deposit';

// ----------------------------------------------------------------------

/** The «واریز» side: everything that credits the user's wallet. */
export const Deposit: FC = () => {
  const [segment, setSegment] = useTabParam(
    'TOMAN' satisfies DepositSegment,
    TRANSACTIONS_PARAM.SEGMENT,
    TRANSACTIONS_PARAM_DEPENDENTS[TRANSACTIONS_PARAM.SEGMENT]
  );

  const { tabs, activeTab } = useGuardedTabs(DEPOSIT_SEGMENTS, segment);

  if (!activeTab) return <EmptyContent title="no-access-section" />;

  // The picker travels into the active panel rather than sitting above it: the
  // design puts it on the same row as that panel's own filters.
  const segments = <SegmentedTabs options={tabs} value={activeTab} onChange={setSegment} />;

  if (activeTab === 'CRYPTOCURRENCY') return <CryptocurrencyDeposit segments={segments} />;

  if (activeTab === 'REWARDS') return <Rewards segments={segments} />;

  return <TomanDeposit segments={segments} />;
};
