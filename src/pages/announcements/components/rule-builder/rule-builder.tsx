import type { FC } from 'react';
import type { RuleCatalog } from '@/domains/announcements/utils/rule-catalog';
import type { RuleNodeModel } from '@/domains/announcements/utils/rule-tree';

import { useMemo, useCallback } from 'react';
import { CirclePlus } from 'lucide-react';

import { Chip, Paper, Stack, Button, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { fTehranDateTime } from '@/domains/announcements/utils/tehran-time';
import { summarizeRule, type RuleSummaryContext } from '@/domains/announcements/utils/rule-summary';
import { useCampaignLookup } from '@/domains/announcements/hooks/useAnnouncementCampaigns';
import {
  ruleDepth,
  createLeaf,
  addRuleChild,
  RULE_MAX_DEPTH,
  ruleLeafCount,
  RULE_MAX_LEAVES,
  wrapRootInGroup,
  validateRuleTree,
  withinRuleLimits,
} from '@/domains/announcements/utils/rule-tree';

/** Every campaign uuid a `uuid` param of the tree points at. */
const campaignUuids = (node: RuleNodeModel, catalog: RuleCatalog): string[] => {
  if (node.kind === 'group') return node.children.flatMap((c) => campaignUuids(c, catalog));
  const spec = catalog.get(node.field);
  return (spec?.params ?? [])
    .filter((p) => p.kind === 'uuid')
    .map((p) => node.params[p.name])
    .filter((v): v is string => typeof v === 'string' && v !== '');
};

import { RuleNode } from './rule-node';
import { RuleBuilderContext, type RuleBuilderContextValue } from './rule-builder-context';

// ----------------------------------------------------------------------

type Props = {
  value: RuleNodeModel;
  onChange: (next: RuleNodeModel) => void;
  catalog: RuleCatalog;
  /** Show the local per-node problems (after a submit / preview attempt). */
  showErrors: boolean;
  /** Node id → backend 422 message, placed by the JSON path it named. */
  serverMessages: Map<string, string>;
};

/**
 * AND/OR/NOT tree over the rule catalog. Every edit goes through `commit`, which
 * refuses a tree past the depth (5) or condition (20) limits — the buttons
 * that would get there are disabled with the reason, so the refusal is never
 * silent.
 */
export const RuleBuilder: FC<Props> = ({
  value,
  onChange,
  catalog,
  showErrors,
  serverMessages,
}) => {
  const { t } = useTranslate('common');

  const uuids = useMemo(() => campaignUuids(value, catalog), [value, catalog]);
  const hasCampaignField = useMemo(
    () => [...catalog.values()].some((f) => f.params.some((p) => p.kind === 'uuid')),
    [catalog]
  );
  const campaigns = useCampaignLookup(uuids, hasCampaignField);

  const summary = useMemo<RuleSummaryContext>(
    () => ({
      t: (key, options) => String(t(key, options as never)),
      campaignName: (uuid) => campaigns.byUuid.get(uuid)?.name ?? null,
      formatDate: fTehranDateTime,
    }),
    [t, campaigns]
  );

  const messages = useMemo(() => {
    const map = new Map<string, string>();
    if (showErrors) {
      validateRuleTree(value, catalog).forEach((issue, id) =>
        map.set(
          id,
          t(`announcement.rule-issue.${issue}`, { depth: RULE_MAX_DEPTH, leaves: RULE_MAX_LEAVES })
        )
      );
    }
    serverMessages.forEach((message, id) => map.set(id, message));
    return map;
  }, [value, catalog, showErrors, serverMessages, t]);

  const allows = useCallback<RuleBuilderContextValue['allows']>(
    (edit) => withinRuleLimits(edit(value)),
    [value]
  );

  const commit = useCallback<RuleBuilderContextValue['commit']>(
    (edit) => {
      const next = edit(value);
      if (next === value || !withinRuleLimits(next)) return false;
      onChange(next);
      return true;
    },
    [value, onChange]
  );

  const ctx = useMemo(
    () => ({ catalog, root: value, messages, commit, allows, campaigns, summary }),
    [catalog, value, messages, commit, allows, campaigns, summary]
  );

  const depth = ruleDepth(value);
  const leaves = ruleLeafCount(value);

  return (
    <RuleBuilderContext.Provider value={ctx}>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="subtitle2">{t('announcement.rule.title')}</Typography>
          <Chip
            size="small"
            variant="soft"
            className="ss02"
            color={leaves >= RULE_MAX_LEAVES ? 'warning' : 'default'}
            label={t('announcement.rule.leaf-count', { count: leaves, max: RULE_MAX_LEAVES })}
          />
          <Chip
            size="small"
            variant="soft"
            className="ss02"
            color={depth >= RULE_MAX_DEPTH ? 'warning' : 'default'}
            label={t('announcement.rule.depth-count', { depth, max: RULE_MAX_DEPTH })}
          />
        </Stack>

        <Paper
          variant="outlined"
          sx={{ px: 1.5, py: 1, bgcolor: 'background.neutral', borderStyle: 'dashed' }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('announcement.rule.summary-title')}
          </Typography>
          <Typography variant="body2" className="ss02" data-testid="rule-summary">
            {summarizeRule(value, catalog, summary)}
          </Typography>
        </Paper>

        <RuleNode node={value} depth={0} index={0} siblings={1} isRoot />

        {value.kind === 'leaf' && (
          // A stored tree may be a lone condition; adding a sibling makes it a group.
          <Button
            size="small"
            startIcon={<CirclePlus size={16} />}
            sx={{ alignSelf: 'flex-start' }}
            onClick={() =>
              commit((tree) => {
                const group = wrapRootInGroup(tree);
                return addRuleChild(group, group.id, createLeaf());
              })
            }
          >
            {t('announcement.rule.add-condition')}
          </Button>
        )}
      </Stack>
    </RuleBuilderContext.Provider>
  );
};
