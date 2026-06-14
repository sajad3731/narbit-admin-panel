import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
} from '@mui/material';

import { useCreateInventoryConfig } from 'src/domains/inventory/hooks/useCreateInventoryConfig';
import { useTranslate } from 'src/locales';

import { Field, Form } from 'src/components/hook-form';

import { ENFORCEMENT_MODE } from 'src/constants/selects';

import {
  configCreateDefaults,
  getConfigCreateSchema,
  type ConfigCreateFormValues,
} from '../schema';

interface CreateConfigModalProps {
  open: boolean;
  onClose: () => void;
}

export const CreateConfigModal: FC<CreateConfigModalProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');
  const { mutateAsync, isPending } = useCreateInventoryConfig();

  const methods = useForm<ConfigCreateFormValues>({
    resolver: zodResolver(getConfigCreateSchema(t) as any),
    defaultValues: configCreateDefaults,
  });

  useEffect(() => {
    if (!open) return;
    methods.reset(configCreateDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      await mutateAsync({
        providerName: values.providerName,
        currencyType: values.currencyType,
        desiredBalance: values.desiredBalance,
        trackMovements: values.trackMovements,
        enforcementMode: values.enforcementMode,
        warnDeviationPercent: values.warnDeviationPercent ?? null,
        alertDeviationPercent: values.alertDeviationPercent ?? null,
      });
      toast.success(t('inventory.save-success'));
      onClose();
    } catch {
      // global toast handled by axios interceptor for 401/409/500/503
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2 }}
      >
        {t('inventory.create-config')}
        <IconButton size="small" edge="end" onClick={onClose}>
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Stack
            direction="column"
            sx={{
              gap: 2,
              pt: 2,
            }}
          >
            <Field.Text name="providerName" label={t('inventory.provider')} />
            <Field.Text name="currencyType" label={t('inventory.currency')} />
            <Field.Text
              name="desiredBalance"
              type="number"
              label={t('inventory.desired-balance')}
            />
            <Field.Switch name="trackMovements" label={t('inventory.track-movements')} />
            <Field.Select name="enforcementMode" label={t('inventory.enforcement-mode')}>
              {ENFORCEMENT_MODE.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {t(option.label)}
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Text
              name="warnDeviationPercent"
              type="number"
              label={t('inventory.warn-deviation-percent')}
            />
            <Field.Text
              name="alertDeviationPercent"
              type="number"
              label={t('inventory.alert-deviation-percent')}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: 'center',
            }}
          >
            <Button variant="outlined" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={isPending}>
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
