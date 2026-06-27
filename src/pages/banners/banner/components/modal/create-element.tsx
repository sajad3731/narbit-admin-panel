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

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field } from '@/components/hook-form';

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
  const alt = useWatch({ control, name: 'alt' });

  const clearFile = () => setValue('file', undefined);

  const closeForm = () => {
    clearFile();
    dialogProps.onClose?.({}, 'escapeKeyDown');
  };

  const submitHandler = async () => {
    if (!dialogProps.onClose) return;
    onSubmit();
  };

  return (
    <Dialog
      {...dialogProps}
      onClose={(e, r) => {
        clearFile();
        dialogProps.onClose?.(e, r);
      }}
    >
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
        <Stack
          direction="column"
          sx={{
            gap: 3,
            pt: 2,
          }}
        >
          <Field.Upload name="file" onDelete={clearFile} />
          <Typography
            variant="caption"
            sx={{
              color: 'action.active',
              textAlign: 'right',
            }}
          >
            {file?.name}
          </Typography>
          <Field.Text name="alt" label="alt" />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeForm} variant="outlined" color="inherit">
          {t('cancel')}
        </Button>
        <Can
          anyOf={[
            PERM.createUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost,
            PERM.updateUiElementApiV1AdminUiElementsUiElementUuidPut,
          ]}
        >
          <Button variant="contained" onClick={submitHandler} disabled={!file || !alt}>
            {t('confirm')}
          </Button>
        </Can>
      </DialogActions>
    </Dialog>
  );
};
