import type { GuideId } from './types';

import { useState, useCallback } from 'react';

// ----------------------------------------------------------------------
// The guides never open by themselves: an operator in the queue is working
// against a deadline. A guide nobody has opened yet shows a dot on its button
// instead. "Seen" is per browser; if storage is blocked the dot simply stays off.

const storageKey = (guide: GuideId) => `gift-cards.guide.${guide}.seen.v1`;

const readSeen = (guide: GuideId) => {
  try {
    return window.localStorage.getItem(storageKey(guide)) === '1';
  } catch {
    return true;
  }
};

export const useGuideSeen = (guide: GuideId) => {
  const [seen, setSeen] = useState(() => readSeen(guide));

  const markSeen = useCallback(() => {
    setSeen(true);
    try {
      window.localStorage.setItem(storageKey(guide), '1');
    } catch {
      // Storage blocked; nothing to remember.
    }
  }, [guide]);

  return { seen, markSeen };
};
