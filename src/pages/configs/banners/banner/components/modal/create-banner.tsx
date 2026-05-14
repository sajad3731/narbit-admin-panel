import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { FormValues } from '../../schema';

import { X } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import {
  Dialog,
  Button,
  IconButton,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface CreateBannerModalProps extends DialogProps {
  itemsCount?: number;
}

export const CreateBannerModal: FC<CreateBannerModalProps> = ({
  itemsCount = 0,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const { control, reset } = useFormContext<FormValues>();

  const closeForm = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
  };

  const onSubmit = () => {
    closeForm();
    reset();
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
        {t('edit-notification')}
        <IconButton onClick={closeForm} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Field.Text name="title" label={t('banner-name')} />
        <Field.Text name="link" label={t('banner-link')} />
        <Field.Select
          name="order"
          label={t('priority')}
          slotProps={{
            select: { native: true },
          }}
          required
        >
          <option value="parent" style={{ display: 'none' }} />
          {[...Array(itemsCount)].map((_item, index) => {
            const showIndex = index + 1;
            return (
              <option key={`banner order select - ${showIndex}`} value={showIndex}>
                {showIndex}
              </option>
            );
          })}
        </Field.Select>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeForm} variant="outlined" color="inherit">
          {t('cancel')}
        </Button>
        <Button
          // onClick={handleSubmit}
          // loading={submitLoading}
          variant="contained"
          onClick={onSubmit}
        >
          {t('confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
