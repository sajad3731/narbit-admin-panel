import type { FC } from 'react';

import { useState } from 'react';

import { EmptyContent } from '@/components/empty-content';

import { useGuardedTabs } from '@/hooks/use-guarded-tabs';

import { INTERNAL_TRANSFER, type InternalTransferTab } from '../../constants';
import { SegmentedTabs } from '../segmented-tabs';
import { AllInternalTransfers } from './all-internal-transfers';
import { CampaignPayouts } from './campaign-payouts';
import { GiftCodes } from './gift-codes';

// ----------------------------------------------------------------------

export const InternalTransfer: FC = () => {
  const [segment, setSegment] = useState<InternalTransferTab>('ALL');

  const { tabs, activeTab } = useGuardedTabs(INTERNAL_TRANSFER, segment);

  if (!activeTab) return <EmptyContent title="no-access-section" />;

  // The picker travels into the active panel rather than sitting above it: the
  // design puts it on the same row as that panel's own filters.
  const segments = <SegmentedTabs options={tabs} value={activeTab} onChange={setSegment} />;

  if (activeTab === 'CAMPAIGN_PAYOUTS') return <CampaignPayouts segments={segments} />;

  if (activeTab === 'GIFT_CODES') return <GiftCodes segments={segments} />;

  return <AllInternalTransfers segments={segments} />;
};
