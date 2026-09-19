import type { FC, ReactNode } from 'react';

import { Stack } from '@mui/material';

import { EmptyContent } from '@/components/empty-content';

import { useGuardedTabs } from '@/hooks/use-guarded-tabs';
import { useTabParam } from '@/hooks/use-tab-param';

import { DEPOSIT_REWARDS, TRANSACTIONS_PARAM, type DepositReward } from '../../../constants';
import { InternalTransfers } from '../../internal-transfers';
import { SegmentedTabs } from '../../segmented-tabs';
import { CampaignPayouts } from './campaign-payouts';
import { GiftCodes } from './gift-codes';

// ----------------------------------------------------------------------

interface RewardsProps {
  /** The deposit side's own picker, which this level sits under. */
  segments: ReactNode;
}

// ----------------------------------------------------------------------

/**
 * «جوایز و انتقال داخلی» — the credits that reach the user from another account
 * rather than from outside: transfers they received, campaign rewards and
 * redeemed gift codes.
 */
export const Rewards: FC<RewardsProps> = ({ segments }) => {
  const [reward, setReward] = useTabParam(
    'INTERNAL_TRANSFER' satisfies DepositReward,
    TRANSACTIONS_PARAM.REWARD
  );

  const { tabs, activeTab } = useGuardedTabs(DEPOSIT_REWARDS, reward);

  if (!activeTab) return <EmptyContent title="no-access-section" />;

  // Both pickers travel into the panel together, the nested one under its
  // parent, so the panel's filters keep the rest of the row as on every other
  // tab.
  const pickers = (
    <Stack spacing={1}>
      {segments}
      <SegmentedTabs options={tabs} value={activeTab} onChange={setReward} />
    </Stack>
  );

  if (activeTab === 'CAMPAIGN_PAYOUTS') return <CampaignPayouts segments={pickers} />;

  if (activeTab === 'GIFT_CODES') return <GiftCodes segments={pickers} />;

  // What this user received from another account.
  return <InternalTransfers direction="RECEIVED" segments={pickers} />;
};
