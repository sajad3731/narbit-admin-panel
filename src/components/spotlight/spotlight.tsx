import { Search } from 'lucide-react';
import { useEffect, useCallback } from 'react';

import { useTheme } from '@mui/material/styles';
import Dialog, { dialogClasses } from '@mui/material/Dialog';
import InputAdornment from '@mui/material/InputAdornment';
import InputBase, { inputBaseClasses } from '@mui/material/InputBase';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';
import { Scrollbar } from '@/components/scrollbar';
import { SearchNotFound } from '@/components/search-not-found';

import { useSpotlight } from './context';
import { SpotlightFavorites } from './spotlight-favorites';
import { SpotlightResults } from './spotlight-results';
import { useSpotlightSearch } from './use-spotlight-search';

// ----------------------------------------------------------------------
// Global command palette. Mounted once by the dashboard layout; the ⌘K / Ctrl+K
// shortcut and the `open` state live in `SpotlightProvider`. The same index is
// rendered inline — grouped — by the home page.

export function Spotlight() {
  const theme = useTheme();
  const { t } = useTranslate('common');
  const { open, onClose } = useSpotlight();

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const {
    query,
    setQuery,
    reset,
    dataFiltered,
    notFound,
    highlighted,
    setHighlighted,
    listRef,
    onSelect,
    onKeyDown,
  } = useSpotlightSearch<HTMLDivElement>({ onNavigate: handleClose });

  // Every open starts from a clean slate. Resetting on open rather than on
  // close keeps the exit transition from flashing the full list, and covers the
  // ⌘K toggle, which closes the dialog without going through `handleClose`.
  useEffect(() => {
    if (!open) return;

    reset();
  }, [open, reset]);

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open={open}
      onClose={handleClose}
      onKeyDown={onKeyDown}
      transitionDuration={{ enter: theme.transitions.duration.shortest, exit: 100 }}
      sx={{
        [`& .${dialogClasses.paper}`]: { mt: 15, overflow: 'unset' },
        [`& .${dialogClasses.container}`]: { alignItems: 'flex-start' },
      }}
    >
      <InputBase
        fullWidth
        autoFocus={open}
        placeholder={`${t('search')}...`}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        startAdornment={
          <InputAdornment position="start">
            <Search size={24} color={theme.vars.palette.text.disabled} />
          </InputAdornment>
        }
        endAdornment={<Label sx={{ letterSpacing: 1, color: 'text.secondary' }}>esc</Label>}
        inputProps={{ id: 'spotlight-input' }}
        sx={{
          p: 3,
          borderBottom: `solid 1px ${theme.vars.palette.divider}`,
          [`& .${inputBaseClasses.input}`]: { typography: 'h6' },
        }}
      />

      {/* Pinned above the scroll area — the shortcuts stay reachable while scrolling. */}
      <SpotlightFavorites
        onSelect={onSelect}
        sx={{ pt: 2.5, px: 1.5, borderBottom: `solid 1px ${theme.vars.palette.divider}` }}
      />

      {notFound ? (
        <SearchNotFound query={query} sx={{ py: 15, px: 2.5 }} />
      ) : (
        <Scrollbar ref={listRef} sx={{ p: 2.5, height: 400 }}>
          <SpotlightResults
            query={query}
            options={dataFiltered}
            highlighted={highlighted}
            onSelect={onSelect}
            onHighlight={setHighlighted}
          />
        </Scrollbar>
      )}
    </Dialog>
  );
}
