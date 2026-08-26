import type { FC } from 'react';

import { useState } from 'react';

import { WITHDRAWAL_SEGMENTS, type WithdrawalSegment } from '../../constants';
import { SegmentedTabs } from '../segmented-tabs';
import { CryptocurrencyWithdrawal } from './cryptocurrency-withdrawal';
import { TomanWithdrawal } from './toman-withdrawal';

// ----------------------------------------------------------------------

/** The «برداشت» side: everything that debits the user's wallet. */
export const Withdrawal: FC = () => {
  const [segment, setSegment] = useState<WithdrawalSegment>('TOMAN');

  const segments = (
    <SegmentedTabs options={WITHDRAWAL_SEGMENTS} value={segment} onChange={setSegment} />
  );

  if (segment === 'CRYPTOCURRENCY') return <CryptocurrencyWithdrawal segments={segments} />;

  return <TomanWithdrawal segments={segments} />;
};
