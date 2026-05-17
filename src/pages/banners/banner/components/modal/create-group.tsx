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
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface CreateGroupModalProps extends DialogProps {
  itemsCount?: number;
  onSubmit?: () => void;
  // currentOrder?: number | string;
}

export const CreateGroupModal: FC<CreateGroupModalProps> = ({
  itemsCount = 1,
  onSubmit,
  // currentOrder,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const { control, reset } = useFormContext<FormValues>();

  const currentOrder = useWatch({ control, name: 'order' });

  const closeForm = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    reset();
  };

  const submitHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    if (!onSubmit) return;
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
        {t('create-new-banner')}
        <IconButton onClick={closeForm} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack direction="column" gap={3} pt={2}>
          <Field.Text name="title" label={t('banner-name')} />
          <Field.Text name="link" label={t('banner-link')} />
          <Field.Select name="order" label={t('priority')} required>
            {[...Array(itemsCount)].map((_item, index) => {
              const showIndex = index + 1;
              return (
                <option
                  disabled={currentOrder === showIndex}
                  tabIndex={showIndex}
                  style={{ cursor: 'pointer' }}
                  key={`banner_order_select_${showIndex}`}
                  value={showIndex}
                >
                  {showIndex}
                </option>
              );
            })}
          </Field.Select>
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
