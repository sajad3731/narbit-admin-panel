import { useState, useEffect, useCallback } from 'react';

// ----------------------------------------------------------------------
// The how-to guide opens by itself the first time an admin lands on the
// feature, and stays one click away after that. "Seen" is per browser; storage
// can be blocked (private mode), in which case the guide simply opens again.

const STORAGE_KEY = 'announcements.guide.seen.v1';

const readSeen = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return true;
  }
};

const writeSeen = () => {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Storage blocked; nothing to remember.
  }
};

export const useAnnouncementGuide = ({ autoOpen = false }: { autoOpen?: boolean } = {}) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (autoOpen && !readSeen()) setOpen(true);
  }, [autoOpen]);

  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => {
    writeSeen();
    setOpen(false);
  }, []);

  return { open, show, close };
};
