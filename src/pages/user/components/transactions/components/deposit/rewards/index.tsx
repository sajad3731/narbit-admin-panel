import type { FC, ReactNode } from 'react';

import { useState } from 'react';

import { REWARD_TABS, type RewardTab } from '../../../constants';
import { ChipTabs } from '../../chip-tabs';
import { TransactionsToolbar } from '../../transactions-toolbar';
import { CampaignPayouts } from './campaign-payouts';
import { GiftCodes } from './gift-codes';
import { InternalTransfer } from './internal-transfer';

// ----------------------------------------------------------------------

interface RewardsProps {
  segments: ReactNode;
}

// ----------------------------------------------------------------------

/**
 * «جوایز و انتقال داخلی» — the credits that arrive without a deposit: what other
 * users transferred in, and what campaigns and gift codes paid out. None of the
 * three takes a filter, so the chip row stands where the filters otherwise do.
 */
export const Rewards: FC<RewardsProps> = ({ segments }) => {
  const [tab, setTab] = useState<RewardTab>('INTERNAL_TRANSFER');

  const renderPanel = () => {
    if (tab === 'CAMPAIGN_PAYOUTS') return <CampaignPayouts />;

    if (tab === 'GIFT_CODES') return <GiftCodes />;

    return <InternalTransfer />;
  };

  return (
    <>
      <TransactionsToolbar segments={segments}>
        <ChipTabs options={REWARD_TABS} value={tab} onChange={setTab} />
      </TransactionsToolbar>
      {renderPanel()}
    </>
  );
};
