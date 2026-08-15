import type { DialogProps as MuiDialogProps } from '@mui/material';

// ----------------------------------------------------------------------

export type DialogCloseReason = 'backdropClick' | 'escapeKeyDown' | 'closeButtonClick';

export interface DialogProps extends Omit<MuiDialogProps, 'onClose'> {
  /** Rendering a close button is the default; opt out for dialogs that must be dismissed by an action. */
  hideCloseButton?: boolean;
  onClose?: (event: object, reason: DialogCloseReason) => void;
}
