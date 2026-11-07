import type { FC } from 'react';

import { useState } from 'react';

import {
  Alert,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { parsePastedCodes } from '@/domains/gift-cards/utils/code-rows';
import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

interface PasteCodesDialogProps {
  open: boolean;
  /** How many rows are free, i.e. how many lines can be used. */
  capacity: number;
  onApply: (codes: string[]) => void;
  onClose: () => void;
}

/** The pasted text is dropped on every exit; only the form rows keep the codes. */
export const PasteCodesDialog: FC<PasteCodesDialogProps> = ({
  open,
  capacity,
  onApply,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const [text, setText] = useState('');

  const lines = parsePastedCodes(text);
  const extra = lines.length - capacity;

  const close = () => {
    setText('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
      <DialogTitle>{t('gift-card.complete.paste-title')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={6}
            autoComplete="off"
            label={t('gift-card.complete.paste-label')}
            helperText={t('gift-card.complete.paste-help', { capacity })}
            slotProps={{ htmlInput: { dir: 'ltr', spellCheck: false } }}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          {extra > 0 && (
            <Alert severity="warning">{t('gift-card.complete.paste-extra', { extra })}</Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" color="inherit" onClick={close}>
          {t('gift-card.actions.cancel')}
        </Button>
        <Button
          variant="contained"
          disabled={!lines.length || extra > 0}
          onClick={() => {
            onApply(lines);
            close();
          }}
        >
          {t('gift-card.complete.paste-apply')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
