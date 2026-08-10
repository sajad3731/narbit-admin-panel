import type { DialogProps } from '@mui/material';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { type FC } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { NETWORK_CURRENCY_TYPE, NETWORK_TYPE, VIRTUAL_MACHINE_TYPE } from '@/constants/selects';
import { useCreateNetworkCurrencyConfig } from '@/domains/configs/network-currencies/hooks/useCreateNetworkCurrencyConfig';
import { hasContractAddress } from '@/domains/configs/network-currencies/network-currencies.rules';
import { ConfigFields } from './config-fields';
import { createDefaultValues, getCreateFormSchema, type CreateFormValues } from './schema';

// ------------------------------------------------------------ //

export const CreateNetworkCurrencyConfigModal: FC<DialogProps> = ({ ...dialogProps }) => {
  // =============== HOOKS =============== //
  const { t } = useTranslate('common');

  // =============== FORM =============== //
  const methods = useForm<CreateFormValues>({
    resolver: zodResolver(getCreateFormSchema(t) as any),
    defaultValues: createDefaultValues,
  });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset(createDefaultValues);
  };

  const networkCurrencyType = useWatch({
    control: methods.control,
    name: 'network_currency_type',
  });
  const currencyType = useWatch({ control: methods.control, name: 'currency_type' });

  // =============== API CALLS =============== //
  const { mutate: createConfig, isPending } = useCreateNetworkCurrencyConfig(closeFormHandler);

  const onSubmit = (values: CreateFormValues) => createConfig(values);

  // =============== RENDERS =============== //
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
        {t('network-currencies.new-cryptocurrency')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>

      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack direction="column" sx={{ gap: 2.5, py: 3 }}>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                border: 0.5,
                borderColor: 'divider',
                borderRadius: 1,
                px: 2,
                py: 1,
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t('status')}
              </Typography>
              {/* ================== STATUS TYPE ================== */}
              <Field.EnumSwitch
                name="status_type"
                activeEnum="ACTIVE"
                inactiveEnum="INACTIVE"
                activeLabel={t('active')}
                inactiveLabel={t('not-active')}
              />
            </Stack>

            <Grid container spacing={2}>
              {/* ================== CURRENCY ================== */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <CurrenciesAutoComplete
                  name="currency_type"
                  label={t('cryptocurrency')}
                  valueKey="code"
                />
              </Grid>
              {/* ================== VIRTUAL MACHINE ================== */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Select
                  name="virtual_machine_type"
                  label={t('network-currencies.virtual-machine')}
                  required
                >
                  {VIRTUAL_MACHINE_TYPE.map(({ label, value }) => (
                    <MenuItem key={`virtual machine select - ${value}`} value={value}>
                      {t(label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
              {/* ================== NETWORK CURRENCY TYPE ================== */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Select
                  name="network_currency_type"
                  label={t('network-currencies.network-currency-type')}
                  required
                >
                  {NETWORK_CURRENCY_TYPE.map(({ label, value }) => (
                    <MenuItem key={`network currency type select - ${value}`} value={value}>
                      {t(label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
              {/* ================== NETWORK TYPE ================== */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Select
                  name="network_type"
                  label={t('network-currencies.network-type')}
                  required
                >
                  {NETWORK_TYPE.map(({ label, value }) => (
                    <MenuItem key={`network type select - ${value}`} value={value}>
                      {t(label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
            </Grid>

            <Divider />

            <ConfigFields
              showContractAddress={hasContractAddress(networkCurrencyType)}
              unit={currencyType || undefined}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Button variant="outlined" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            <Can perm={PERM.cryptoCreateNetworkCurrencyConfig}>
              <Button variant="contained" type="submit" loading={isPending}>
                {t('confirm')}
              </Button>
            </Can>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
