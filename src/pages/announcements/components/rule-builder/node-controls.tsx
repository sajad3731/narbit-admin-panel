import type { FC } from 'react';
import type { RuleNodeModel } from '@/domains/announcements/utils/rule-tree';

import { Trash2, ArrowUp, ArrowDown } from 'lucide-react';

import { Stack, Tooltip, IconButton, ToggleButton, FormHelperText } from '@mui/material';

import { useTranslate } from '@/locales';
import {
  moveRuleNode,
  removeRuleNode,
  toggleRuleNegation,
} from '@/domains/announcements/utils/rule-tree';

import { useRuleBuilder } from './rule-builder-context';

// ----------------------------------------------------------------------

export type NodeProps = {
  node: RuleNodeModel;
  depth: number;
  index: number;
  siblings: number;
  isRoot?: boolean;
};

// ----------------------------------------------------------------------
// Controls every node shares: NOT, move up/down, remove.

export const NodeControls: FC<NodeProps> = ({ node, index, siblings, isRoot }) => {
  const { t } = useTranslate('common');
  const { commit, allows } = useRuleBuilder();
  const toggleNot = (tree: RuleNodeModel) => toggleRuleNegation(tree, node.id);
  const notBlocked = !node.negated && !allows(toggleNot);

  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', flexShrink: 0 }}>
      <Tooltip
        title={notBlocked ? t('announcement.rule.depth-limit') : t('announcement.rule.not-help')}
      >
        <span>
          <ToggleButton
            size="small"
            value="not"
            selected={node.negated}
            disabled={notBlocked}
            onChange={() => commit(toggleNot)}
            aria-label={t('announcement.rule.not')}
            color="error"
            sx={{ px: 1.25, py: 0.25, fontWeight: 700 }}
          >
            {t('announcement.rule.not')}
          </ToggleButton>
        </span>
      </Tooltip>
      {!isRoot && (
        <>
          <IconButton
            size="small"
            disabled={index === 0}
            aria-label={t('announcement.rule.move-up')}
            onClick={() => commit((tree) => moveRuleNode(tree, node.id, -1))}
          >
            <ArrowUp size={16} />
          </IconButton>
          <IconButton
            size="small"
            disabled={index === siblings - 1}
            aria-label={t('announcement.rule.move-down')}
            onClick={() => commit((tree) => moveRuleNode(tree, node.id, 1))}
          >
            <ArrowDown size={16} />
          </IconButton>
          <IconButton
            size="small"
            color="error"
            aria-label={t('announcement.rule.remove')}
            onClick={() => commit((tree) => removeRuleNode(tree, node.id))}
          >
            <Trash2 size={16} />
          </IconButton>
        </>
      )}
    </Stack>
  );
};

export const NodeMessage: FC<{ id: string }> = ({ id }) => {
  const { messages } = useRuleBuilder();
  const message = messages.get(id);
  return message ? (
    <FormHelperText error role="alert" sx={{ mx: 0 }}>
      {message}
    </FormHelperText>
  ) : null;
};
