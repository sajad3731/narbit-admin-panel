// components/modal/create-group.tsx
import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  MenuItem,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field } from '@/components/hook-form';
import { Form } from '@/components/hook-form/form-provider';
import { getGroupSchema, groupDefaultValues, type GroupFormValues } from './schema';

interface CreateGroupModalProps extends Omit<DialogProps, 'onClose' | 'onSubmit'> {
  itemsCount?: number;
  /** seed values when editing an existing group; omit for create */
  initialValues?: GroupFormValues | null;
  onClose: () => void;
  onSubmit: (values: GroupFormValues) => void;
}

export const CreateGroupModal: FC<CreateGroupModalProps> = ({
  itemsCount = 1,
  initialValues,
  onClose,
  onSubmit,
  ...dialogProps
}) => {
  const { t } = useTranslate('common');

  const methods = useForm<GroupFormValues>({
    resolver: zodResolver(getGroupSchema(t)),
    defaultValues: groupDefaultValues,
    mode: 'onChange',
  });

  const {
    handleSubmit,
    reset,
    formState: { isValid },
  } = methods;

  // seed the form only when the modal transitions to open
  useEffect(() => {
    if (dialogProps.open) {
      reset(initialValues ?? groupDefaultValues);
    }
    // intentionally omitting initialValues — we only want to seed on open, not on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open]);

  const handleClose = () => {
    onClose();
    reset(groupDefaultValues);
  };

  const submit = handleSubmit((values) => {
    onSubmit(values);
    reset(groupDefaultValues);
  });

  return (
    <Dialog {...dialogProps} onClose={handleClose}>
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2 }}
      >
        {initialValues ? t('edit-banner') : t('create-new-banner')}
        <IconButton onClick={handleClose} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods}>
        <DialogContent>
          <Stack
            direction="column"
            sx={{
              gap: 3,
              pt: 2,
            }}
          >
            <Field.Text name="title" label={t('banner-name')} />
            <Field.Text name="link" label={t('banner-link')} sx={{ direction: 'rtl' }} />
            <Field.Select name="order" label={t('priority')} required>
              {Array.from({ length: itemsCount }, (_, index) => {
                const value = index + 1;
                return (
                  <MenuItem tabIndex={index} key={`banner_order_${value}`} value={value}>
                    {value}
                  </MenuItem>
                );
              })}
            </Field.Select>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} variant="outlined" color="inherit">
            {t('cancel')}
          </Button>
          <Can
            perm={
              initialValues
                ? PERM.updateUiElementApiV1AdminUiElementsUiElementUuidPut
                : PERM.createUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost
            }
          >
            <Button variant="contained" onClick={submit} disabled={!isValid}>
              {t('confirm')}
            </Button>
          </Can>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
