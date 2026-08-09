import type { NetworkCurrencyGroup } from '@/domains/configs/network-currencies/mappers/search-network-currency-configs.mapper';
import type { DialogProps } from '@mui/material';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { LoadingSection } from '@/components/loading-section';
import { ShowWithLogo } from '@/components/show-with-logo';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';
import { useNetworkCurrencyConfig } from '@/domains/configs/network-currencies/hooks/useNetworkCurrencyConfig';
import { useUpdateNetworkCurrencyConfig } from '@/domains/configs/network-currencies/hooks/useUpdateNetworkCurrencyConfig';
import { mapNetworkCurrencyConfigToFormValues } from '@/domains/configs/network-currencies/mappers/update-network-currency-config.mapper';
import { hasContractAddress } from '@/domains/configs/network-currencies/network-currencies.rules';
import { ConfigFields } from './config-fields';
import { editDefaultValues, getEditFormSchema, type EditFormValues } from './schema';

// ------------------------------------------------------------ //

interface EditNetworkCurrencyConfigModalProps extends Omit<DialogProps, 'id'> {
  /** The currency being edited, with one config per network it lives on. */
  group?: NetworkCurrencyGroup | null;
}

// ------------------------------------------------------------ //

export const EditNetworkCurrencyConfigModal: FC<EditNetworkCurrencyConfigModalProps> = ({
  group,
  ...dialogProps
}) => {
  // =============== STATES =============== //
  // Which network tab of this currency is being edited.
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const { data: currencies } = useCurrencies();

  const currencyMeta = group ? currencies?.metaByCode?.[group.currencyType] : undefined;

  // =============== FORM =============== //
  const methods = useForm<EditFormValues>({
    resolver: zodResolver(getEditFormSchema(t) as any),
    defaultValues: editDefaultValues,
  });

  const closeFormHandler = () => {
    if (!dialogProps.onClose) return;
    dialogProps.onClose({}, 'escapeKeyDown');
    methods.reset(editDefaultValues);
  };

  // =============== API CALLS =============== //
  // The row already carries the config, but it comes from a list response —
  // refetching by id keeps the form on the authoritative record.
  const { data, isLoading, isError } = useNetworkCurrencyConfig(selectedId);
  const { mutate: updateConfig, isPending } = useUpdateNetworkCurrencyConfig(closeFormHandler);

  // =============== SELECT THE FIRST NETWORK ON OPEN =============== //
  // The dialog stays mounted, so a dismissal that bypasses `closeFormHandler`
  // (backdrop, Esc) would otherwise leave the previous currency's tab selected.
  useEffect(() => {
    if (!dialogProps.open) return;
    setSelectedId(group?.configs[0]?.id ?? null);
  }, [dialogProps.open, group]);

  // =============== PUT OLD DATA INTO THE FORM =============== //
  useEffect(() => {
    if (!dialogProps.open || !data) return;
    methods.reset(mapNetworkCurrencyConfigToFormValues(data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dialogProps.open, data]);

  const onSubmit = (values: EditFormValues) => {
    if (!selectedId) return;

    updateConfig({
      id: selectedId,
      // The standard is create-only, and decides whether the contract address
      // this form carries is meaningful.
      network_currency_type: data?.network_currency_type,
      ...values,
    });
  };

  // =============== RENDERS =============== //
  return (
    <Dialog fullWidth maxWidth="md" {...dialogProps}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
        }}
      >
        {t('network-currencies.edit-cryptocurrency')}
        <IconButton onClick={closeFormHandler} size="small" edge="end">
          <X />
        </IconButton>
      </DialogTitle>

      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent sx={{ position: 'relative' }}>
          <LoadingSection show={isLoading} />

          <Stack direction="column" sx={{ gap: 2.5, py: 2 }}>
            {/* ================== CURRENCY ================== */}
            <ShowWithLogo
              url={currencyMeta?.logo_url}
              name={currencyMeta?.persian_name || group?.currencyType}
              code={group?.currencyType}
              typographyProps={{ sx: { fontWeight: 700 } }}
            />

            {/* ================== NETWORK TABS ================== */}
            <Tabs
              value={selectedId ?? false}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ borderBottom: 0.5, borderColor: 'divider' }}
            >
              {group?.configs.map((config) => (
                <Tab
                  key={config.id}
                  value={config.id}
                  label={config.networkLabel}
                  onClick={() => setSelectedId(config.id)}
                />
              ))}
            </Tabs>

            {isError ? (
              <Alert severity="error" sx={{ my: 3 }}>
                {t('network-currencies.load-error')}
              </Alert>
            ) : (
              <>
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
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {data?.networkLabel ?? '-'}
                  </Typography>
                  {/* ================== STATUS TYPE ================== */}
                  {/* Saved with the rest of the form — the update endpoint takes
                      the status alongside every other field. */}
                  <Field.EnumSwitch
                    name="status_type"
                    activeEnum="ACTIVE"
                    inactiveEnum="INACTIVE"
                    activeLabel={t('active')}
                    inactiveLabel={t('not-active')}
                    disabled={!data}
                  />
                </Stack>

                <ConfigFields
                  showContractAddress={hasContractAddress(data?.network_currency_type)}
                  unit={group?.currencyType}
                  disabled={!data}
                />
              </>
            )}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Button variant="outlined" onClick={closeFormHandler}>
              {t('cancel')}
            </Button>
            <Can perm={PERM.cryptoUpdateNetworkCurrencyConfig}>
              <Button
                variant="contained"
                type="submit"
                loading={isPending}
                // Editing needs the loaded record: it supplies the values the
                // update endpoint requires but that have no input of their own.
                disabled={!data || !methods.formState.isDirty}
              >
                {t('confirm')}
              </Button>
            </Can>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
