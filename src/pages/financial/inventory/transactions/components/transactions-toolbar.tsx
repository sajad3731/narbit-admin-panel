import type { FC } from 'react';

import { Grid2X2 } from 'lucide-react';

import { Button, Grid, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { Field } from '@/components/hook-form';
import { TRADE_SIDE } from '@/constants/selects';

// ----------------------------------------------------------------------

interface TransactionsToolbarProps {
  /** Providers to filter by — empty for a role that cannot list them, which then goes without the filter. */
  providers: string[];
  exporting: boolean;
  onExport: () => void;
}

// ----------------------------------------------------------------------

/**
 * The list's filters and its export.
 *
 * The fields live in the list's form, so this has to render inside its `Form`.
 */
export const TransactionsToolbar: FC<TransactionsToolbarProps> = ({
  providers,
  exporting,
  onExport,
}) => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', p: 2 }}>
      {providers.length > 0 && (
        <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
          <Field.Select name="provider_name" label={t('inventory.provider')} clearable>
            <MenuItem value="" sx={{ display: 'none' }} />
            {providers.map((name) => (
              <MenuItem key={name} value={name}>
                {name}
              </MenuItem>
            ))}
          </Field.Select>
        </Grid>
      )}
      <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
        <Field.Select name="side_type" label={t('inventory.trade-side')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {TRADE_SIDE.map(({ value, label }) => (
            <MenuItem key={value} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
        <Field.DatePicker name="date_from" label={t('from-date')} />
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
        <Field.DatePicker name="date_to" label={t('to-date')} />
      </Grid>
      <Can perm={PERM.otcExportInventoryMovementsCsv}>
        <Grid size={{ xs: 12, sm: 'auto' }} sx={{ marginInlineStart: { sm: 'auto' } }}>
          <Button
            variant="text"
            color="inherit"
            startIcon={<Grid2X2 size={20} />}
            loading={exporting}
            onClick={onExport}
            fullWidth
          >
            {t('inventory.export-excel')}
          </Button>
        </Grid>
      </Can>
    </Grid>
  );
};
