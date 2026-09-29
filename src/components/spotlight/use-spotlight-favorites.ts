import { useMemo, useCallback } from 'react';

import { useLocalStorage } from 'minimal-shared/hooks';

// ----------------------------------------------------------------------
// Starred destinations, kept per browser. There is no favorites endpoint, so
// local storage is the store; entries are plain paths, resolved back to labels
// against the (permission-filtered) index at render time — a favorite the roles
// can no longer reach simply stops showing up.

export const FAVORITES_LIMIT = 5;

const STORAGE_KEY = 'spotlight-favorites';

export type SpotlightFavoritesValue = {
  favorites: string[];
  isFavorite: (path: string) => boolean;
  /** False once the limit is reached — the stars of unstarred rows go disabled. */
  canAddFavorite: boolean;
  onToggleFavorite: (path: string) => void;
};

export function useFavoritesState(): SpotlightFavoritesValue {
  const { state, setState } = useLocalStorage<{ paths: string[] }>(STORAGE_KEY, { paths: [] });

  // Hand-edited or stale storage shouldn't be able to break the palette.
  const favorites = useMemo(
    () => (Array.isArray(state?.paths) ? state.paths.slice(0, FAVORITES_LIMIT) : []),
    [state]
  );

  const isFavorite = useCallback((path: string) => favorites.includes(path), [favorites]);

  const onToggleFavorite = useCallback(
    (path: string) => {
      if (favorites.includes(path)) {
        setState({ paths: favorites.filter((item) => item !== path) });
        return;
      }

      if (favorites.length >= FAVORITES_LIMIT) return;

      setState({ paths: [...favorites, path] });
    },
    [favorites, setState]
  );

  return useMemo(
    () => ({
      favorites,
      isFavorite,
      canAddFavorite: favorites.length < FAVORITES_LIMIT,
      onToggleFavorite,
    }),
    [favorites, isFavorite, onToggleFavorite]
  );
}
