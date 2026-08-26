import type { FC } from 'react';

import { useState } from 'react';

import { DEPOSIT_SEGMENTS, type DepositSegment } from '../../constants';
import { SegmentedTabs } from '../segmented-tabs';
import { CryptocurrencyDeposit } from './cryptocurrency-deposit';
import { Rewards } from './rewards';
import { TomanDeposit } from './toman-deposit';

// ----------------------------------------------------------------------

/** The «واریز» side: everything that credits the user's wallet. */
export const Deposit: FC = () => {
  const [segment, setSegment] = useState<DepositSegment>('TOMAN');

  // The picker travels into the active panel rather than sitting above it: the
  // design puts it on the same row as that panel's own filters.
  const segments = (
    <SegmentedTabs options={DEPOSIT_SEGMENTS} value={segment} onChange={setSegment} />
  );

  if (segment === 'CRYPTOCURRENCY') return <CryptocurrencyDeposit segments={segments} />;

  if (segment === 'REWARDS') return <Rewards segments={segments} />;

  return <TomanDeposit segments={segments} />;
};
