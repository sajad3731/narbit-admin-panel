import type { MouseEvent } from 'react';

/**
 * Wraps a click handler so the clicked element loses focus before `fn` runs.
 * Use it on dialog/modal triggers: otherwise MUI marks the background as
 * aria-hidden while the trigger still holds focus, which breaks assistive
 * technology and logs a console warning.
 */
export const blurThenRun =
  (fn?: () => void) => (e: MouseEvent<HTMLElement>) => {
    e.currentTarget.blur();
    fn?.();
  };
