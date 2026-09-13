import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';
import type { ConfigFormValues } from '../../schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';

import {
  Alert,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { toast } from '@/components/snackbar';
import { ToggleRow } from '@/components/toggle-row';
import { ENFORCEMENT_MODE } from '@/constants/selects';
import { useUpdateInventoryConfig } from '@/domains/inventory/hooks/useUpdateInventoryConfig';

import { configDefaults, getConfigSchema } from '../../schema';
import { LockedPairFields } from './locked-pair-fields';

// ----------------------------------------------------------------------

interface EditConfigDialogProps {
  /** The pair whose config to edit; the dialog is open while there is one. */
  row: MappedInventoryDashboardRow | null;
  onClose: () => void;
}

// ----------------------------------------------------------------------

/**
 * A pair's target and thresholds. The dashboard row already carries the live
 * config in display units, so the form starts from it — no fetch of its own.
 */
export const EditConfigDialog: FC<EditConfigDialogProps> = ({ row, onClose }) => {
  const { t } = useTranslate('common');

  const { mutateAsync, isPending } = useUpdateInventoryConfig();

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getConfigSchema(t), [t]);

  const methods = useForm<ConfigFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: configDefaults,
  });

  useEffect(() => {
    if (!row) return;

    methods.reset({
      desired_balance: row.desired_balance,
      track_movements: row.track_movements,
      enforcement_mode: row.enforcement_mode,
      warn_deviation_percent: row.warn_deviation_percent ?? '',
      alert_deviation_percent: row.alert_deviation_percent ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row]);

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!row) return;

    try {
      await mutateAsync({
        uuid: row.otc_provider_inventory_config_uuid,
        currencyType: row.currency_type,
        input: values,
      });
      toast.success(t('inventory.save-success'));
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  return (
    <Dialog
      open={!!row}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { maxWidth: 480 } } }}
    >
      <DialogTitle>{t('inventory.config-edit-title')}</DialogTitle>

      {row && (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent>
            <Stack sx={{ gap: 2, pt: 1 }}>
              <Alert severity="warning">{t('inventory.warning-versioning')}</Alert>
              <LockedPairFields row={row} />
              <Field.Text
                name="desired_balance"
                type="number"
                label={t('inventory.desired-balance')}
              />
              <ToggleRow name="track_movements" label={t('inventory.track-movements')} />
              <Field.Select name="enforcement_mode" label={t('inventory.enforcement-mode')}>
                {ENFORCEMENT_MODE.map(({ value, label }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
              <Field.Text
                name="warn_deviation_percent"
                type="number"
                label={t('inventory.warn-deviation-percent')}
              />
              <Field.Text
                name="alert_deviation_percent"
                type="number"
                label={t('inventory.alert-deviation-percent')}
              />
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button variant="outlined" onClick={onClose}>
              {t('back')}
            </Button>
            <Button variant="contained" type="submit" loading={isPending}>
              {t('save-changes')}
            </Button>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
