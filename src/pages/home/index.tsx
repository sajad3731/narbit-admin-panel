import type { FC } from 'react';

import { Search } from 'lucide-react';
import { useState } from 'react';
import { Navigate } from 'react-router';

import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

import { useTranslate } from '@/locales';

import { SearchNotFound } from '@/components/search-not-found';
import {
  getShortcutLabel,
  SpotlightFavorites,
  SpotlightResults,
  useSpotlightSearch,
} from '@/components/spotlight';

import { consumeReturnTo } from '@/auth/utils/return-to';

// ─────────────────────────────────────────────────────────────────────────────
// Landing page (`/`). Open to every signed-in admin — it carries no permission
// guard of its own, because the only thing it renders is the spotlight index,
// which `useSpotlightItems` has already narrowed to the destinations the
// current roles can actually open.

const HomeSearch: FC = () => {
  const theme = useTheme();
  const { t } = useTranslate('common');

  const {
    items,
    query,
    setQuery,
    dataFiltered,
    notFound,
    highlighted,
    setHighlighted,
    listRef,
    onSelect,
    onKeyDown,
  } = useSpotlightSearch<HTMLDivElement>();

  // No accessible destination at all — a role with no read permission anywhere.
  const isEmptyIndex = !items.length;

  return (
    <Stack spacing={4} sx={{ py: 5, mx: 'auto', width: 1, maxWidth: 720 }}>
      <Stack spacing={1} sx={{ textAlign: 'center' }}>
        <Typography variant="h4">{t('home.title')}</Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('home.subtitle', { shortcut: getShortcutLabel() })}
        </Typography>
      </Stack>

      <TextField
        fullWidth
        autoFocus
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onKeyDown}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Search size={22} color={theme.vars.palette.text.disabled} />
              </InputAdornment>
            ),
          },
        }}
      />

      {isEmptyIndex ? (
        <Paper variant="outlined" sx={{ py: 10, px: 2.5, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('home.no-access')}
          </Typography>
        </Paper>
      ) : (
        <Box ref={listRef}>
          <SpotlightFavorites onSelect={onSelect} sx={{ mb: 3 }} />

          {notFound ? (
            <SearchNotFound query={query} sx={{ py: 10, px: 2.5 }} />
          ) : (
            <SpotlightResults
              query={query}
              options={dataFiltered}
              highlighted={highlighted}
              onSelect={onSelect}
              onHighlight={setHighlighted}
            />
          )}
        </Box>
      )}
    </Stack>
  );
};

// ----------------------------------------------------------------------

const Home: FC = () => {
  // A login round trip always lands here, whatever page it started from — send
  // the user back to that page instead of showing the search.
  const [returnTo] = useState(consumeReturnTo);

  if (returnTo) return <Navigate to={returnTo} replace />;

  return <HomeSearch />;
};

export default Home;
