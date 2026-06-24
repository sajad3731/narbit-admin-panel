import type { Editor } from '@tiptap/react';
import type { EditorVariable } from '@/components/editor/types';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import { styled } from '@mui/material/styles';

import { editorClasses } from '@/components/editor/classes';

// ----------------------------------------------------------------------

type VariableBarProps = {
  editor: Editor;
  variables: EditorVariable[];
};

export function VariableBar({ editor, variables }: VariableBarProps) {
  const handleInsert = (key: string) => {
    editor.chain().focus().insertVariable(key).run();
  };

  return (
    <BarRoot className={editorClasses.variableBar}>
      {variables.map((variable) => (
        <Chip
          key={variable.key}
          size="small"
          variant="soft"
          color="primary"
          label={variable.label}
          title={variable.description ?? variable.label}
          onClick={() => handleInsert(variable.key)}
          sx={{ flexShrink: 0, cursor: 'pointer' }}
        />
      ))}
    </BarRoot>
  );
}

// ----------------------------------------------------------------------

const BarRoot = styled(Box)(({ theme }) => ({
  ...theme.mixins.scrollbarStyles(theme),
  display: 'flex',
  flexWrap: 'nowrap',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  marginTop: theme.spacing(1),
  paddingBottom: theme.spacing(0.5),
  overflowX: 'auto',
  overflowY: 'hidden',
}));
