import type { GiftCardOrderDTO } from '@/domains/gift-cards/api/types';
import type { FC } from 'react';
import type { AddCodeFormValues } from '../schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Button, DialogActions, DialogContent, DialogTitle, Grid } from '@mui/material';

import { Dialog } from '@/components/dialog';
import { Form } from '@/components/hook-form';

import { useAddCode } from '@/domains/gift-cards/hooks/useOrder';
import { getMessage, isDuplicateCodeError } from '@/domains/gift-cards/utils/api-errors';
import { useTranslate } from '@/locales';
import { toApiDateTime } from '@/utils/date';

import { emptyCodeRow, getAddCodeSchema } from '../schema';
import { CodeRowFields } from './code-row-fields';

// ----------------------------------------------------------------------

interface AddCodeDialogProps {
  open: boolean;
  order: GiftCardOrderDTO;
  onClose: () => void;
}

/** The replacement half of void and re-enter (runbook §3). */
export const AddCodeDialog: FC<AddCodeDialogProps> = ({ open, order, onClose }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const schema = useMemo(() => getAddCodeSchema(t), [t]);
  const methods = useForm<AddCodeFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: emptyCodeRow,
  });

  const add = useAddCode(order.gift_card_order_uuid);

  const close = () => {
    methods.reset(emptyCodeRow);
    add.reset();
    onClose();
  };

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await add.mutateAsync({
        version: order.version,
        code: {
          code: values.code.trim(),
          pin: values.pin.trim() || null,
          link: values.link.trim() || null,
          expires_at: values.expires_at ? toApiDateTime(values.expires_at as never, 'end') : null,
        },
      });
      toast.success(tMessages('gift-card.code-added'));
      close();
    } catch (error) {
      if (isDuplicateCodeError(error)) {
        methods.setError('code', {
          type: 'server',
          message: getMessage(error) ?? tMessages('gift-card.duplicate-code'),
        });
      }
    }
  });

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="md">
      <DialogTitle>{t('gift-card.codes.add')}</DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Grid container spacing={1.5} sx={{ pt: 1 }}>
            <CodeRowFields />
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={close}>
            {t('gift-card.actions.cancel')}
          </Button>
          <Button variant="contained" type="submit" loading={add.isPending}>
            {t('gift-card.actions.save')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
