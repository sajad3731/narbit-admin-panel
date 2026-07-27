import type { Editor } from '@tiptap/react';
import type { EditorToolbarItemProps } from '@/components/editor/types';

import { useCallback } from 'react';
import { usePopover } from 'minimal-shared/hooks';

import Menu from '@mui/material/Menu';
import Divider from '@mui/material/Divider';
import { listClasses } from '@mui/material/List';
import { buttonBaseClasses } from '@mui/material/ButtonBase';

import { editorClasses } from '@/components/editor/classes';
import { ToolbarItem } from './toolbar-item';

// ----------------------------------------------------------------------

type TableBlockProps = Pick<EditorToolbarItemProps, 'icon'> & {
  editor: Editor;
  active?: boolean;
};

type TableAction = {
  label: string;
  run: (chain: ReturnType<Editor['chain']>) => { run: () => boolean };
  /** Divider rendered above the item. */
  divider?: boolean;
};

// Everything below "Insert table" only makes sense with the caret inside a
// table, so the whole group is gated on `isActive('table')` rather than on each
// command's own `can()` — the commands are no-ops outside a table anyway.
const TABLE_ACTIONS: TableAction[] = [
  { label: 'Insert column before', run: (chain) => chain.addColumnBefore() },
  { label: 'Insert column after', run: (chain) => chain.addColumnAfter() },
  { label: 'Delete column', run: (chain) => chain.deleteColumn() },
  { label: 'Insert row before', run: (chain) => chain.addRowBefore(), divider: true },
  { label: 'Insert row after', run: (chain) => chain.addRowAfter() },
  { label: 'Delete row', run: (chain) => chain.deleteRow() },
  { label: 'Merge cells', run: (chain) => chain.mergeCells(), divider: true },
  { label: 'Split cell', run: (chain) => chain.splitCell() },
  { label: 'Toggle header row', run: (chain) => chain.toggleHeaderRow() },
  { label: 'Delete table', run: (chain) => chain.deleteTable(), divider: true },
];

export function TableBlock({ editor, icon, active }: TableBlockProps) {
  const { anchorEl, open, onOpen, onClose } = usePopover();

  const handleRun = useCallback(
    (action: TableAction) => {
      onClose();
      action.run(editor.chain().focus()).run();
    },
    [editor, onClose]
  );

  const handleInsert = useCallback(() => {
    onClose();
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }, [editor, onClose]);

  const buttonId = 'table-menu-button';
  const menuId = 'table-menu';

  return (
    <>
      <ToolbarItem
        id={buttonId}
        aria-label="Table"
        aria-controls={open ? menuId : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        active={active || open}
        className={editorClasses.toolbar.table}
        onClick={onOpen}
        icon={icon}
      />

      <Menu
        id={menuId}
        anchorEl={anchorEl}
        open={open}
        onClose={onClose}
        slotProps={{
          list: { 'aria-labelledby': buttonId },
          paper: {
            sx: {
              width: 190,
              [`& .${listClasses.root}`]: { gap: 0.5, display: 'flex', flexDirection: 'column' },
              [`& .${buttonBaseClasses.root}`]: {
                px: 1,
                width: 1,
                height: 34,
                borderRadius: 0.75,
                justifyContent: 'flex-start',
                '&:hover': { backgroundColor: 'action.hover' },
              },
            },
          },
        }}
      >
        <ToolbarItem component="li" label="Insert table" onClick={handleInsert} />

        {TABLE_ACTIONS.map((action) => [
          action.divider && <Divider key={`${action.label}-divider`} sx={{ my: 0.5 }} />,
          <ToolbarItem
            key={action.label}
            component="li"
            label={action.label}
            disabled={!active}
            onClick={() => handleRun(action)}
          />,
        ])}
      </Menu>
    </>
  );
}
