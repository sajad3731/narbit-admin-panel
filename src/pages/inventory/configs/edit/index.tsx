import type { FC } from 'react';
import type { MappedInventoryConfig } from '@/domains/inventory/mappers/search-inventory-configs.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router';
import { toast } from 'sonner';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import { Dialog } from '@/components/dialog';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { useSearchInventoryConfigs } from '@/domains/inventory/hooks/useSearchInventoryConfigs';
import { useUpdateInventoryConfig } from '@/domains/inventory/hooks/useUpdateInventoryConfig';
import { useTranslate } from '@/locales';
import { AccessForbidden } from '@/pages/error/403';

import { Field, Form } from '@/components/hook-form';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';
import { ENFORCEMENT_MODE } from '@/constants/selects';

import {
  configUpdateDefaults,
  getConfigUpdateSchema,
  type ConfigUpdateFormValues,
} from '../schema';

const findConfig = (
  rows: MappedInventoryConfig[],
  uuid: string
): MappedInventoryConfig | undefined => rows.find((row) => row.id === uuid);

interface DiffEntry {
  key: string;
  before: string;
  after: string;
}

const computeDiff = (current: MappedInventoryConfig, next: ConfigUpdateFormValues): DiffEntry[] => {
  const out: DiffEntry[] = [];
  const pairs: Array<
    [
      string,
      string | number | boolean | null | undefined,
      string | number | boolean | null | undefined,
    ]
  > = [
    ['desired_balance', current.desiredBalance, next.desiredBalance],
    ['track_movements', current.trackMovements, next.trackMovements],
    ['enforcement_mode', current.enforcementMode, next.enforcementMode],
    ['warn_deviation_percent', current.warnDeviationPercent, next.warnDeviationPercent],
    ['alert_deviation_percent', current.alertDeviationPercent, next.alertDeviationPercent],
  ];
  pairs.forEach(([key, before, after]) => {
    if (String(before ?? '') !== String(after ?? '')) {
      out.push({ key, before: String(before ?? '—'), after: String(after ?? '—') });
    }
  });
  return out;
};

const InventoryConfigEditPage: FC = () => {
  const { t } = useTranslate('common');
  const { can } = useRoles();
  // The page loads the config through the configs search and saves it through
  // the config update — each check names the endpoint it actually depends on
  // rather than any role in the OTC domain.
  const canRead = can(PERM.otcSearchOtcProviderInventoryConfigs);
  const canWrite = can(PERM.otcUpdateOtcProviderInventoryConfig);
  const { uuid } = useParams<{ uuid: string }>();
  const { push } = useRouter();
  const { mutateAsync, isPending } = useUpdateInventoryConfig();

  const [pendingValues, setPendingValues] = useState<ConfigUpdateFormValues | null>(null);

  const { data, isFetching } = useSearchInventoryConfigs({
    page: 0,
    rowsPerPage: 100,
    includeArchived: true,
  });

  const target = useMemo(
    () => (uuid ? findConfig(data?.rows ?? [], uuid) : undefined),
    [data, uuid]
  );

  const methods = useForm<ConfigUpdateFormValues>({
    resolver: zodResolver(getConfigUpdateSchema(t) as any),
    defaultValues: configUpdateDefaults,
  });

  useEffect(() => {
    if (!target) return;
    methods.reset(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const onSubmit = methods.handleSubmit((values) => {
    setPendingValues(values);
  });

  const onConfirm = async () => {
    if (!uuid || !pendingValues || !target) return;
    try {
      await mutateAsync({
        uuid,
        input: {
          // currencyType drives toman→rial conversion in the mapper (IRR only).
          currencyType: target.currencyType,
          desiredBalance: pendingValues.desiredBalance,
          trackMovements: pendingValues.trackMovements,
          enforcementMode: pendingValues.enforcementMode,
          warnDeviationPercent: pendingValues.warnDeviationPercent ?? null,
          alertDeviationPercent: pendingValues.alertDeviationPercent ?? null,
        },
      });
      toast.success(t('inventory.save-success'));
      setPendingValues(null);
      push(paths.financial.inventory.configs.root);
    } catch {
      // global toast handled by axios interceptor for 401/409/500/503
    }
  };

  if (!canRead) {
    return <AccessForbidden />;
  }

  if (isFetching && !target) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          py: 6,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!target) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
          }}
        >
          {t('inventory.no-configs')}
        </Typography>
      </Paper>
    );
  }

  const diffs = pendingValues ? computeDiff(target, pendingValues) : [];

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        sx={{
          mb: 2,
          gap: 1,
        }}
      >
        <Typography variant="h5">{t('inventory.config-edit-title')}</Typography>
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
          }}
        >
          {target.providerName} · {target.currencyMeta?.persian_name ?? target.currencyType}
        </Typography>
      </Stack>
      <Alert severity="warning" sx={{ mb: 2 }}>
        {t('inventory.warning-versioning')}
      </Alert>
      <Form methods={methods} onSubmit={onSubmit}>
        <Stack
          sx={{
            gap: 2,
            maxWidth: 520,
          }}
        >
          <Field.Text
            name="desiredBalance"
            type="number"
            label={t('inventory.desired-balance')}
            disabled={!canWrite}
          />
          <Field.Switch
            name="trackMovements"
            label={t('inventory.track-movements')}
            disabled={!canWrite}
          />
          <Field.Select
            name="enforcementMode"
            label={t('inventory.enforcement-mode')}
            disabled={!canWrite}
          >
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
            disabled={!canWrite}
          />
          <Field.Text
            name="alertDeviationPercent"
            type="number"
            label={t('inventory.alert-deviation-percent')}
            disabled={!canWrite}
          />

          {canWrite ? (
            <Stack
              direction="row"
              sx={{
                gap: 1.5,
              }}
            >
              <Button
                variant="outlined"
                onClick={() => push(paths.financial.inventory.configs.root)}
              >
                {t('back')}
              </Button>
              <Button variant="contained" type="submit">
                {t('save-changes')}
              </Button>
            </Stack>
          ) : null}
        </Stack>
      </Form>
      <Dialog
        open={Boolean(pendingValues)}
        onClose={() => setPendingValues(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>{t('inventory.diff-title')}</DialogTitle>
        <DialogContent>
          {diffs.length === 0 ? (
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
              }}
            >
              —
            </Typography>
          ) : (
            <Stack
              sx={{
                gap: 0.5,
              }}
            >
              {diffs.map((d) => (
                <Typography key={d.key} variant="body2">
                  <strong>{d.key}</strong>: {d.before} → {d.after}
                </Typography>
              ))}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setPendingValues(null)}>
            {t('cancel')}
          </Button>
          <Button variant="contained" loading={isPending} onClick={onConfirm}>
            {t('inventory.diff-confirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default InventoryConfigEditPage;
