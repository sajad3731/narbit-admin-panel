import type { FC } from 'react';

import { X } from 'lucide-react';

import { IconButton, Dialog as MuiDialog } from '@mui/material';

import type { DialogProps } from './types';

// ----------------------------------------------------------------------

/**
 * Drop-in replacement for MUI's `Dialog` that renders the close button itself,
 * so no modal has to repeat it. `onClose` is called with the `closeButtonClick`
 * reason when the button is used.
 */
export const Dialog: FC<DialogProps> = ({ children, onClose, hideCloseButton, ...props }) => (
  <MuiDialog {...props} onClose={onClose}>
    {children}
    {!!onClose && !hideCloseButton && (
      <IconButton
        aria-label="close"
        onClick={(event) => onClose(event, 'closeButtonClick')}
        sx={{
          position: 'absolute',
          right: 8,
          top: 8,
          color: (theme) => theme.palette.grey[500],
        }}
      >
        <X />
      </IconButton>
    )}
  </MuiDialog>
);
