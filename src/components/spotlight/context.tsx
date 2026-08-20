import { use, useMemo, useState, useEffect, createContext, useCallback } from 'react';

// ----------------------------------------------------------------------
// Open/close state of the spotlight, plus the global ⌘K / Ctrl+K listener.
// The provider owns the shortcut (not the dialog) so the palette can also be
// opened from anywhere else — a header button, an empty state, a shortcut hint.

export type SpotlightContextValue = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onToggle: () => void;
};

export const SpotlightContext = createContext<SpotlightContextValue | undefined>(undefined);

// ----------------------------------------------------------------------

type SpotlightProviderProps = {
  children: React.ReactNode;
};

export function SpotlightProvider({ children }: SpotlightProviderProps) {
  const [open, setOpen] = useState(false);

  const onOpen = useCallback(() => setOpen(true), []);

  const onClose = useCallback(() => setOpen(false), []);

  const onToggle = useCallback(() => setOpen((prev) => !prev), []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // ⌘K on macOS, Ctrl+K on Windows/Linux — both modifiers are accepted on
      // every platform, so a Mac user on an external PC keyboard is covered too.
      const isShortcut =
        (event.metaKey || event.ctrlKey) && event.key?.toLowerCase() === 'k' && !event.altKey;

      if (!isShortcut) return;

      // Chrome/Firefox bind Ctrl+K to the address bar search.
      event.preventDefault();
      onToggle();
    },
    [onToggle]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  const memoizedValue = useMemo(
    () => ({ open, onOpen, onClose, onToggle }),
    [open, onOpen, onClose, onToggle]
  );

  return <SpotlightContext value={memoizedValue}>{children}</SpotlightContext>;
}

// ----------------------------------------------------------------------

export function useSpotlight() {
  const context = use(SpotlightContext);

  if (!context) throw new Error('useSpotlight must be used inside SpotlightProvider');

  return context;
}
