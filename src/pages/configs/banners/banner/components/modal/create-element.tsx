import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { FormValues } from '../../schema';

import { X } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import {
  Stack,
  Dialog,
  Button,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface CreateElementModalProps extends DialogProps {
  itemsCount?: number;
  onSubmit: () => void;
}

export const CreateElementModal: FC<CreateElementModalProps> = ({
  itemsCount = 1,
  onSubmit,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const { control, setValue } = useFormContext<FormValues>();

  const file = useWatch({ control, name: 'file' });

  const closeForm = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const submitHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    onSubmit();
  };

  return (
    <Dialog {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('add-new-image')}
        <IconButton onClick={closeForm} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack direction="column" gap={3} pt={2}>
          <Field.Upload name="file" onRemove={() => setValue('file', undefined)} />
          <Typography variant="caption" color="action.active" textAlign="right">
            {file?.name}
          </Typography>
          <Field.Text name="alt" label="alt" />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeForm} variant="outlined" color="inherit">
          {t('cancel')}
        </Button>
        <Button variant="contained" onClick={submitHandler}>
          {t('confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
