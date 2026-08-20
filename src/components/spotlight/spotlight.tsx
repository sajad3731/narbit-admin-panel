import type { KeyboardEvent } from 'react';

import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import { Search } from 'lucide-react';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { useTheme } from '@mui/material/styles';
import Dialog, { dialogClasses } from '@mui/material/Dialog';
import InputAdornment from '@mui/material/InputAdornment';
import InputBase, { inputBaseClasses } from '@mui/material/InputBase';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';

import { useTranslate } from '@/locales';

import { Label } from '@/components/label';
import { Scrollbar } from '@/components/scrollbar';
import { SearchNotFound } from '@/components/search-not-found';

import { useRouter } from '@/routes/hooks';

import { useSpotlight } from './context';
import { ResultItem } from './result-item';
import { useSpotlightItems } from './use-spotlight-items';
import { applyFilter } from './utils';

// ----------------------------------------------------------------------
// Global command palette. Mounted once by the dashboard layout; the ⌘K / Ctrl+K
// shortcut and the `open` state live in `SpotlightProvider`.

export function Spotlight() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslate('common');
  const { open, onClose } = useSpotlight();

  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);

  const listRef = useRef<HTMLUListElement>(null);

  const items = useSpotlightItems();

  const dataFiltered = useMemo(() => applyFilter({ inputData: items, query }), [items, query]);

  const notFound = !dataFiltered.length;

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleSelect = useCallback(
    (path: string) => {
      handleClose();
      // `router.push` wraps `useNavigate`. The whole string is forwarded as-is,
      // so an entry pointing at `/some-path?tab=specific-tab` keeps its query.
      router.push(path);
    },
    [handleClose, router]
  );

  // Every open starts from a clean slate. Resetting on open rather than on
  // close keeps the exit transition from flashing the full list, and covers the
  // ⌘K toggle, which closes the dialog without going through `handleClose`.
  useEffect(() => {
    if (!open) return;

    setQuery('');
    setHighlighted(0);
  }, [open]);

  // A new query re-orders the list, so the highlight goes back to the top.
  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  // Keep the keyboard-highlighted row inside the scroll viewport.
  useEffect(() => {
    const node = listRef.current?.children[highlighted] as HTMLElement | undefined;
    node?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!dataFiltered.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlighted((prev) => (prev + 1) % dataFiltered.length);
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlighted((prev) => (prev - 1 + dataFiltered.length) % dataFiltered.length);
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const item = dataFiltered[highlighted];

      if (item) handleSelect(item.path);
    }
  };

  const renderResults = () => (
    <MenuList
      ref={listRef}
      disablePadding
      sx={{
        [`& .${menuItemClasses.root}`]: {
          p: 0,
          mb: 0,
          '&:hover': { bgcolor: 'transparent' },
        },
      }}
    >
      {dataFiltered.map((item, index) => {
        const partsTitle = parse(item.label, match(item.label, query, { insideWords: true }));
        const partsPath = parse(item.path, match(item.path, query, { insideWords: true }));

        return (
          <MenuItem disableRipple key={item.path}>
            <ResultItem
              path={partsPath}
              title={partsTitle}
              group={item.groupLabel}
              selected={index === highlighted}
              onClick={() => handleSelect(item.path)}
              onMouseEnter={() => setHighlighted(index)}
            />
          </MenuItem>
        );
      })}
    </MenuList>
  );

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open={open}
      onClose={handleClose}
      onKeyDown={handleKeyDown}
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

      {notFound ? (
        <SearchNotFound query={query} sx={{ py: 15, px: 2.5 }} />
      ) : (
        <Scrollbar sx={{ p: 2.5, height: 400 }}>{renderResults()}</Scrollbar>
      )}
    </Dialog>
  );
}
