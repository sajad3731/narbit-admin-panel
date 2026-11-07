import type { GiftCardOrderDetailOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';
import type { CompleteFormValues } from '../schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { CirclePlus, ClipboardPaste, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { Field, Form } from '@/components/hook-form';

import { useCompleteOrder } from '@/domains/gift-cards/hooks/useOrder';
import { getDuplicateRows, isDuplicateCodeError } from '@/domains/gift-cards/utils/api-errors';
import { getPartialDelivery } from '@/domains/gift-cards/utils/partial-delivery';
import { useTranslate } from '@/locales';
import { toApiDateTime } from '@/utils/date';

import { fUsdt } from '../../utils';
import { completeDefaults, emptyCodeRow, getCompleteSchema } from '../schema';
import { CodeRowFields } from './code-row-fields';
import { PasteCodesDialog } from './paste-codes-dialog';

// ----------------------------------------------------------------------

const toText = (value: string) => value.trim() || null;

/**
 * Plain codes exist here and nowhere else: never logged, never in the URL or browser
 * storage, and the form is wiped as soon as the server has them. The mutation is
 * reset for the same reason, since it remembers its variables.
 */
export const CompleteForm: FC<{ order: GiftCardOrderDetailOutputDTOV1 }> = ({ order }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const schema = useMemo(() => getCompleteSchema(t, order.quantity), [t, order.quantity]);
  const methods = useForm<CompleteFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: completeDefaults,
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: methods.control,
    name: 'codes',
  });

  const [pasteOpen, setPasteOpen] = useState(false);
  const [confirmPartial, setConfirmPartial] = useState(false);

  const complete = useCompleteOrder(order.gift_card_order_uuid);

  const rowCount = fields.length;
  const isPartial = rowCount < order.quantity;
  const partial = getPartialDelivery(order, rowCount);
  const partialText = t('gift-card.complete.partial', {
    delivered: partial.delivered,
    refunded: partial.refundedCount,
    amount: fUsdt(partial.refundedUsdt),
  });

  const submit = methods.handleSubmit(async (values) => {
    setConfirmPartial(false);
    try {
      await complete.mutateAsync({
        codes: values.codes.map((row) => ({
          code: row.code.trim(),
          pin: toText(row.pin),
          link: toText(row.link),
          expires_at: row.expires_at ? toApiDateTime(row.expires_at as never, 'end') : null,
        })),
        cost_usdt: toText(values.cost_usdt),
        provider_name: toText(values.provider_name),
        provider_reference: toText(values.provider_reference),
        admin_note: toText(values.admin_note),
      });
      methods.reset(completeDefaults);
      complete.reset();
      toast.success(tMessages('gift-card.completed'));
    } catch (error) {
      if (!isDuplicateCodeError(error)) return;

      // The server names no row yet, so a lone row is the only one it can mean.
      const rows = getDuplicateRows(error);
      const target = rows.length ? rows : rowCount === 1 ? [0] : [];
      target.forEach((row) => {
        methods.setError(`codes.${row}.code`, {
          type: 'server',
          message: tMessages('gift-card.duplicate-code'),
        });
      });
      if (!target.length) toast.error(tMessages('gift-card.duplicate-code-unknown-row'));
    }
  });

  const onSubmit = isPartial
    ? methods.handleSubmit(() => setConfirmPartial(true))
    : (submit as () => void);

  const fillRows = (codes: string[]) => {
    const rows = methods.getValues('codes');
    const queue = [...codes];
    const filled = rows.map((row) =>
      row.code.trim() ? row : { ...row, code: queue.shift() ?? '' }
    );
    replace([...filled, ...queue.map((code) => ({ ...emptyCodeRow, code }))]);
  };

  const emptyRows = methods.getValues('codes').filter((row) => !row.code.trim()).length;

  return (
    <Card>
      <CardHeader
        title={t('gift-card.complete.title')}
        subheader={t('gift-card.complete.subtitle', { quantity: order.quantity })}
        slotProps={{ title: { variant: 'subtitle1' } }}
        action={
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<ClipboardPaste size={18} />}
            onClick={() => setPasteOpen(true)}
          >
            {t('gift-card.complete.paste')}
          </Button>
        }
      />
      <Form methods={methods} onSubmit={onSubmit}>
        <CardContent>
          <Stack spacing={2} divider={<Divider flexItem sx={{ borderStyle: 'dashed' }} />}>
            {fields.map((field, index) => (
              <Stack key={field.id} direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                <Typography
                  variant="subtitle2"
                  className="ss02"
                  sx={{ width: 24, pt: 2, flexShrink: 0, textAlign: 'center' }}
                >
                  {index + 1}
                </Typography>
                <Grid container spacing={1.5} sx={{ flexGrow: 1 }}>
                  <CodeRowFields prefix={`codes.${index}.`} />
                </Grid>
                <Tooltip title={t('gift-card.complete.remove-row')}>
                  <span>
                    <IconButton
                      sx={{ mt: 1 }}
                      aria-label={t('gift-card.complete.remove-row')}
                      disabled={rowCount === 1}
                      onClick={() => remove(index)}
                    >
                      <Trash2 size={18} />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            ))}
          </Stack>

          <Button
            sx={{ mt: 2 }}
            startIcon={<CirclePlus size={18} />}
            disabled={rowCount >= order.quantity}
            onClick={() => append(emptyCodeRow)}
          >
            {t('gift-card.complete.add-row')}
          </Button>

          {isPartial && (
            <Alert severity="warning" sx={{ mt: 2 }} className="ss02">
              {partialText}
            </Alert>
          )}

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Field.Text
                name="cost_usdt"
                type="number"
                label={t('gift-card.fields.cost')}
                slotProps={{
                  input: { endAdornment: <InputAdornment position="end">USDT</InputAdornment> },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Field.Text name="provider_name" label={t('gift-card.fields.provider')} />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Field.Text
                name="provider_reference"
                label={t('gift-card.fields.provider-reference')}
              />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="admin_note"
                label={t('gift-card.fields.admin-note')}
                helperText={t('gift-card.complete.note-help')}
                multiline
                minRows={2}
              />
            </Grid>
          </Grid>

          <Stack direction="row" sx={{ mt: 3, justifyContent: 'flex-end' }}>
            <Button type="submit" variant="contained" size="large" loading={complete.isPending}>
              {t('gift-card.actions.complete')}
            </Button>
          </Stack>
        </CardContent>
      </Form>

      <PasteCodesDialog
        open={pasteOpen}
        capacity={order.quantity - rowCount + emptyRows}
        onApply={fillRows}
        onClose={() => setPasteOpen(false)}
      />

      <ConfirmDialog
        open={confirmPartial}
        title={t('gift-card.complete.partial-title')}
        content={<span className="ss02">{partialText}</span>}
        onClose={() => setConfirmPartial(false)}
        action={
          <Button
            variant="contained"
            color="warning"
            loading={complete.isPending}
            onClick={() => void submit()}
          >
            {t('gift-card.complete.partial-confirm')}
          </Button>
        }
      />
    </Card>
  );
};
