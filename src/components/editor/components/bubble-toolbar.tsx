import type { Editor } from '@tiptap/react';

import { BubbleMenu } from '@tiptap/react/menus';

import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';

import { LinkBlock } from './link-block';
import { editorClasses } from '@/components/editor/classes';
import { ToolbarItem } from './toolbar-item';
import { toolbarIcons } from './toolbar-icons';
import { useToolbarState } from './use-toolbar-state';

// ----------------------------------------------------------------------

type BubbleToolbarProps = React.ComponentProps<typeof ToolbarRoot> & {
  editor: Editor;
};

export function BubbleToolbar({ editor, sx, ...other }: BubbleToolbarProps) {
  const toolbarState = useToolbarState(editor);

  const chainCommands = () => editor.chain().focus();

  return (
    <BubbleMenu editor={editor}>
      <ToolbarRoot sx={sx} {...other}>
        <ToolbarItem
          aria-label="Bold"
          active={toolbarState.isBold}
          className={editorClasses.toolbar.bold}
          onClick={() => chainCommands().toggleBold().run()}
          icon={toolbarIcons.bold}
        />
        <ToolbarItem
          aria-label="Italic"
          active={toolbarState.isItalic}
          className={editorClasses.toolbar.italic}
          onClick={() => chainCommands().toggleItalic().run()}
          icon={toolbarIcons.italic}
        />
        <ToolbarItem
          aria-label="Strike"
          active={toolbarState.isStrike}
          className={editorClasses.toolbar.strike}
          onClick={() => chainCommands().toggleStrike().run()}
          icon={toolbarIcons.strike}
        />
        <LinkBlock
          editor={editor}
          active={toolbarState.isLink}
          linkIcon={toolbarIcons.link}
          unlinkIcon={toolbarIcons.unlink}
        />
        <Divider orientation="vertical" flexItem sx={{ height: 16, my: 'auto' }} />
        <ToolbarItem
          aria-label="Clear format"
          className={editorClasses.toolbar.clear}
          onClick={() => chainCommands().clearNodes().unsetAllMarks().run()}
          icon={toolbarIcons.clear}
        />
      </ToolbarRoot>
    </BubbleMenu>
  );
}

// ----------------------------------------------------------------------

const ToolbarRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(0.5),
  padding: theme.spacing(0.5),
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.vars.customShadows.z8,
  backgroundColor: theme.vars.palette.background.paper,
  border: `1px solid ${theme.vars.palette.shared.paperOutlined}`,
}));
