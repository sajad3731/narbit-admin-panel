import type { SxProps, Theme } from '@mui/material/styles';

import { X } from 'lucide-react';

import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

// ----------------------------------------------------------------------

// Shared className used by the hover/focus visibility styles below. Every
// clear button rendered by the Field components carries this class so a single
// `sx` snippet (`clearableInputSx`) can reveal them on hover/focus.
export const CLEAR_BUTTON_CLASS = 'rhf-clear-button';

// ----------------------------------------------------------------------

type ClearAdornmentProps = {
  onClear: () => void;
  ariaLabel?: string;
  /** Applied to the InputAdornment — e.g. to offset from a select's dropdown arrow. */
  sx?: SxProps<Theme>;
};

/**
 * End adornment with an X icon that clears a single field. Used by the
 * search/filter Field components. Visibility is controlled by `clearableInputSx`
 * (hidden until the input is hovered or focused).
 */
export function ClearAdornment({ onClear, ariaLabel = 'clear', sx }: ClearAdornmentProps) {
  return (
    <InputAdornment position="end" sx={sx}>
      <IconButton
        size="small"
        edge="end"
        tabIndex={-1}
        aria-label={ariaLabel}
        className={CLEAR_BUTTON_CLASS}
        // Prevent the input from losing focus / pickers from toggling on press.
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClear}
      >
        <X size={16} />
      </IconButton>
    </InputAdornment>
  );
}

// ----------------------------------------------------------------------

/**
 * Reveals the clear button only while the input is hovered or focused (uses
 * opacity, not display, so the layout never shifts). Mirrors MUI X's own
 * pattern: on touch devices (no fine pointer) the button stays visible so it
 * remains reachable without a mouse.
 */
export const clearableInputSx: SxProps<Theme> = {
  [`& .${CLEAR_BUTTON_CLASS}`]: { opacity: 1 },
  '@media (pointer: fine)': {
    [`& .${CLEAR_BUTTON_CLASS}`]: {
      opacity: 0,
      pointerEvents: 'none',
      transition: (theme) =>
        theme.transitions.create('opacity', {
          duration: theme.transitions.duration.shortest,
        }),
    },
    [`&:hover .${CLEAR_BUTTON_CLASS}, &:focus-within .${CLEAR_BUTTON_CLASS}`]: {
      opacity: 1,
      pointerEvents: 'auto',
    },
  },
};
