import type { FC } from 'react';
import type { NodeProps } from './node-controls';
import type { RuleNodeModel, RuleGroupModel } from '@/domains/announcements/utils/rule-tree';

import { ListPlus, CirclePlus } from 'lucide-react';

import { Box, Paper, Stack, Button, Tooltip, ToggleButton, ToggleButtonGroup } from '@mui/material';

import { useTranslate } from '@/locales';
import {
  createLeaf,
  createGroup,
  addRuleChild,
  updateRuleNode,
} from '@/domains/announcements/utils/rule-tree';

import { RuleLeaf } from './rule-leaf';
import { useRuleBuilder } from './rule-builder-context';
import { NodeMessage, NodeControls } from './node-controls';

// ----------------------------------------------------------------------

export const RuleNode: FC<NodeProps> = (props) =>
  props.node.kind === 'group' ? (
    <RuleGroup {...props} node={props.node} />
  ) : (
    <RuleLeaf {...props} node={props.node} />
  );

// ----------------------------------------------------------------------

const DEPTH_COLORS = [
  'primary.main',
  'info.main',
  'secondary.main',
  'warning.main',
  'success.main',
];

const RuleGroup: FC<NodeProps & { node: RuleGroupModel }> = (props) => {
  const { node, depth } = props;
  const { t } = useTranslate('common');
  const { commit, allows, messages } = useRuleBuilder();

  const addCondition = (tree: RuleNodeModel) => addRuleChild(tree, node.id, createLeaf());
  const addGroup = (tree: RuleNodeModel) =>
    addRuleChild(tree, node.id, createGroup(node.op === 'AND' ? 'OR' : 'AND', [createLeaf()]));

  return (
    <Paper
      variant="outlined"
      role="group"
      aria-label={t(`announcement.rule.group-${node.op}`)}
      sx={{
        p: 1.5,
        borderInlineStartWidth: 4,
        borderInlineStartColor: DEPTH_COLORS[depth % DEPTH_COLORS.length],
        borderColor: messages.has(node.id) ? 'error.main' : undefined,
        bgcolor: depth % 2 ? 'background.neutral' : 'background.paper',
      }}
    >
      <Stack direction="row" spacing={1} sx={{ mb: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={node.op}
          onChange={(_, op: 'AND' | 'OR' | null) =>
            op && commit((tree) => updateRuleNode(tree, node.id, (n) => ({ ...n, op })))
          }
          aria-label={t('announcement.rule.combine')}
        >
          <ToggleButton value="AND">{t('announcement.rule.AND')}</ToggleButton>
          <ToggleButton value="OR">{t('announcement.rule.OR')}</ToggleButton>
        </ToggleButtonGroup>
        <Box sx={{ flex: 1 }} />
        <NodeControls {...props} />
      </Stack>

      <Stack spacing={1}>
        {node.children.map((child, index) => (
          <RuleNode
            key={child.id}
            node={child}
            depth={depth + 1}
            index={index}
            siblings={node.children.length}
          />
        ))}
      </Stack>
      <NodeMessage id={node.id} />

      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        <LimitedButton
          icon={<CirclePlus size={16} />}
          label={t('announcement.rule.add-condition')}
          blocked={!allows(addCondition)}
          blockedHint={t('announcement.rule.leaf-limit')}
          onClick={() => commit(addCondition)}
        />
        <LimitedButton
          icon={<ListPlus size={16} />}
          label={t('announcement.rule.add-group')}
          blocked={!allows(addGroup)}
          blockedHint={t('announcement.rule.depth-or-leaf-limit')}
          onClick={() => commit(addGroup)}
        />
      </Stack>
    </Paper>
  );
};

const LimitedButton: FC<{
  icon: React.ReactNode;
  label: string;
  blocked: boolean;
  blockedHint: string;
  onClick: () => void;
}> = ({ icon, label, blocked, blockedHint, onClick }) => (
  <Tooltip title={blocked ? blockedHint : ''}>
    <span>
      <Button size="small" startIcon={icon} disabled={blocked} onClick={onClick}>
        {label}
      </Button>
    </span>
  </Tooltip>
);
