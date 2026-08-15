import type { PopoverActions } from '@mui/material/Popover';

import { useRef, useState, useEffect, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Keeps a Select/Menu dropdown glued to its input while it is open.
//
// MUI positions the menu paper once, then only re-positions on `window` scroll
// (and only when the scroll lock is disabled). Any scroll happening inside a
// nested scroll container — dialog content, a table wrapper, a Scrollbar — never
// reaches `window`, so the paper stays where it was while the input moves away.
// Listening in the capture phase catches those scrolls too and re-anchors.
// ─────────────────────────────────────────────────────────────────────────────

export const useAnchoredMenu = () => {
  const action = useRef<PopoverActions | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;

    const reposition = () => action.current?.updatePosition();

    // Capture phase: `scroll` doesn't bubble, so this is the only way to hear
    // about scrolling in ancestor containers.
    document.addEventListener('scroll', reposition, true);

    return () => document.removeEventListener('scroll', reposition, true);
  }, [open]);

  const onOpen = useCallback(() => setOpen(true), []);
  const onClose = useCallback(() => setOpen(false), []);

  return { action, onOpen, onClose };
};
