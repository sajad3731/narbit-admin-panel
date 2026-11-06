import type { RuleCatalog } from '@/domains/announcements/utils/rule-catalog';
import type { RuleNodeModel } from '@/domains/announcements/utils/rule-tree';
import type { RuleSummaryContext } from '@/domains/announcements/utils/rule-summary';
import type { CampaignLookup } from '@/domains/announcements/hooks/useAnnouncementCampaigns';

import { createContext, useContext } from 'react';

// ----------------------------------------------------------------------

export interface RuleBuilderContextValue {
  catalog: RuleCatalog;
  root: RuleNodeModel;
  /** Node id → message to show on that node (local checks and server 422s). */
  messages: Map<string, string>;
  /** Apply an edit; refused (returns false) when it breaks the depth/leaf limits. */
  commit: (edit: (tree: RuleNodeModel) => RuleNodeModel) => boolean;
  /** Would this edit keep the tree within the limits? Drives disabled buttons. */
  allows: (edit: (tree: RuleNodeModel) => RuleNodeModel) => boolean;
  /** Running campaigns and the saved ones the tree points at. */
  campaigns: CampaignLookup;
  /** Labels and lookups the readable summaries need. */
  summary: RuleSummaryContext;
}

export const RuleBuilderContext = createContext<RuleBuilderContextValue | null>(null);

export const useRuleBuilder = () => {
  const ctx = useContext(RuleBuilderContext);
  if (!ctx) throw new Error('useRuleBuilder must be used inside <RuleBuilder>');
  return ctx;
};
