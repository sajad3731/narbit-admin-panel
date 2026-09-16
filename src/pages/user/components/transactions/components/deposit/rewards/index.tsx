import type { FC, ReactNode } from 'react';

import { useState } from 'react';

import { EmptyContent } from '@/components/empty-content';

import { useGuardedTabs } from '@/hooks/use-guarded-tabs';

import { REWARD_TABS, type RewardTab } from '../../../constants';
import { ChipTabs } from '../../chip-tabs';
import { InternalTransfer } from '../../internal-transfer';
import { TransactionsToolbar } from '../../transactions-toolbar';
import { CampaignPayouts } from './campaign-payouts';
import { GiftCodes } from './gift-codes';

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
  const [tab, setTab] = useState<RewardTab>('CAMPAIGN_PAYOUTS');

  const { tabs, activeTab } = useGuardedTabs(REWARD_TABS, tab);

  const renderPanel = () => {
    if (!activeTab) return <EmptyContent title="no-access-section" />;

    if (activeTab === 'CAMPAIGN_PAYOUTS') return <CampaignPayouts />;

    if (activeTab === 'GIFT_CODES') return <GiftCodes />;

    return <InternalTransfer />;
  };

  return (
    <>
      <TransactionsToolbar segments={segments}>
        {!!activeTab && <ChipTabs options={tabs} value={activeTab} onChange={setTab} />}
      </TransactionsToolbar>
      {renderPanel()}
    </>
  );
};
