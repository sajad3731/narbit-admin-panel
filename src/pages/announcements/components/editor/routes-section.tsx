import type { FC } from 'react';
import type { PickTarget } from '../position-picker/position-picker-dialog';
import type { AnnouncementFormValues } from '../../schema';
import type { AnnouncementPreviewItem } from '../../preview-item';
import type { AnnouncementCatalogDTO } from '@/domains/announcements/api/types';

import { useState, useCallback } from 'react';
import { Crosshair, CirclePlus, Trash2 } from 'lucide-react';
import { useWatch, Controller, useFieldArray, useFormContext } from 'react-hook-form';

import {
  Grid,
  Paper,
  Stack,
  Button,
  Tooltip,
  MenuItem,
  IconButton,
  Typography,
  FormHelperText,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { AnnouncementRouteScopeType } from '@/domains/announcements/api/types';

import { Field } from '@/components/hook-form';

import { emptyRoute } from '../../schema';
import { catalogLabel } from '../../constants';
import { SectionCard } from './section-card';
import { AnchorKeyInput } from '../position-picker/anchor-key-input';
import { PositionPickerDialog } from '../position-picker/position-picker-dialog';

// ----------------------------------------------------------------------

type Props = {
  catalog: AnnouncementCatalogDTO | undefined;
  getPreviewItem: () => AnnouncementPreviewItem;
};

/** `null` = the default / "All routes" row; a number = that route row. */
type PickerSlot = number | null;

export const RoutesSection: FC<Props> = ({ catalog, getPreviewItem }) => {
  const { t } = useTranslate('common');
  const { control, getValues, setValue, formState } = useFormContext<AnnouncementFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'routes' });
  const [scope, type] = useWatch({ control, name: ['route_scope_type', 'announcement_type'] });

  const isAlert = type === 'ALERT';
  const placements = catalog?.placement_types ?? [];
  const routesError = (formState.errors.routes as { message?: string } | undefined)?.message;

  // ---- position picker
  const [slot, setSlot] = useState<PickerSlot | undefined>(undefined);
  const [target, setTarget] = useState<PickTarget | null>(null);

  const openPicker = (next: PickerSlot) => {
    const values = getValues();
    const route = next === null ? null : values.routes[next];
    setSlot(next);
    setTarget(
      route
        ? {
            pattern: route.path_pattern.trim(),
            samplePath: route.sample_path,
            anchorKey: route.anchor_key,
            placement: route.placement_type,
          }
        : {
            pattern: null,
            samplePath: values.default_sample_path,
            anchorKey: values.default_anchor_key,
            placement: values.default_placement_type,
          }
    );
  };

  const keys = (s: PickerSlot) =>
    s === null
      ? ({
          anchor: 'default_anchor_key',
          placement: 'default_placement_type',
          sample: 'default_sample_path',
        } as const)
      : ({
          anchor: `routes.${s}.anchor_key`,
          placement: `routes.${s}.placement_type`,
          sample: `routes.${s}.sample_path`,
        } as const);

  const onPick = useCallback(
    (anchorKey: string, placement: string) => {
      if (slot === undefined) return;
      const k = keys(slot);
      setValue(k.anchor, anchorKey, { shouldDirty: true, shouldValidate: true });
      setValue(k.placement, placement, { shouldDirty: true, shouldValidate: true });
    },
    [slot, setValue]
  );

  const onSamplePathChange = useCallback(
    (path: string) => {
      if (slot !== undefined) setValue(keys(slot).sample, path);
    },
    [slot, setValue]
  );

  return (
    <SectionCard
      section="routes"
      title={t('announcement.sections.routes')}
      subtitle={t('announcement.routes-help')}
    >
      <Stack spacing={2.5}>
        <Field.RadioGroup
          row
          name="route_scope_type"
          options={Object.values(AnnouncementRouteScopeType).map((value) => ({
            value,
            label: t(`announcement.route-scope.${value}`),
          }))}
        />

        {scope === 'SPECIFIC' && (
          <Stack spacing={1.5}>
            {fields.map((item, index) => (
              <Paper key={item.id} variant="outlined" sx={{ p: 2 }}>
                <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
                  <Grid size={{ xs: 12, md: isAlert ? 4 : 11 }}>
                    <Field.Text
                      name={`routes.${index}.path_pattern`}
                      label={t('announcement.fields.path-pattern')}
                      placeholder="/markets/:symbol"
                      dir="ltr"
                      required
                      helperText={t('announcement.path-pattern-help')}
                    />
                  </Grid>
                  {isAlert && (
                    <AnchorFields
                      anchorName={`routes.${index}.anchor_key`}
                      placementName={`routes.${index}.placement_type`}
                      placements={placements}
                      onPick={() => openPicker(index)}
                    />
                  )}
                  <Grid
                    size={{ xs: 12, md: 1 }}
                    sx={{ display: 'flex', justifyContent: 'flex-end' }}
                  >
                    <Tooltip title={t('announcement.remove-route')}>
                      <IconButton
                        color="error"
                        aria-label={t('announcement.remove-route')}
                        onClick={() => remove(index)}
                      >
                        <Trash2 size={18} />
                      </IconButton>
                    </Tooltip>
                  </Grid>
                </Grid>
              </Paper>
            ))}
            {routesError && (
              <FormHelperText error role="alert">
                {routesError}
              </FormHelperText>
            )}
            <Button
              variant="outlined"
              startIcon={<CirclePlus size={16} />}
              onClick={() => append(emptyRoute())}
              sx={{ alignSelf: 'flex-start' }}
            >
              {t('announcement.add-route')}
            </Button>
          </Stack>
        )}

        {isAlert && (
          <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.neutral' }}>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              {scope === 'ALL'
                ? t('announcement.default-anchor.all')
                : t('announcement.default-anchor.fallback')}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
              {t('announcement.default-anchor.help')}
            </Typography>
            <Grid container spacing={2}>
              <AnchorFields
                anchorName="default_anchor_key"
                placementName="default_placement_type"
                placements={placements}
                onPick={() => openPicker(null)}
              />
            </Grid>
          </Paper>
        )}

        {!isAlert && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('announcement.modal-position')}
          </Typography>
        )}
      </Stack>

      <PositionPickerDialog
        open={target !== null}
        target={target}
        placements={placements}
        getPreviewItem={getPreviewItem}
        onSamplePathChange={onSamplePathChange}
        onPick={onPick}
        onClose={() => {
          setTarget(null);
          setSlot(undefined);
        }}
      />
    </SectionCard>
  );
};

// ----------------------------------------------------------------------

type AnchorFieldsProps = {
  anchorName: 'default_anchor_key' | `routes.${number}.anchor_key`;
  placementName: string;
  placements: string[];
  onPick: () => void;
};

/** Anchor + placement, filled by the picker and still editable by hand. */
const AnchorFields: FC<AnchorFieldsProps> = ({ anchorName, placementName, placements, onPick }) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext<AnnouncementFormValues>();

  return (
    <>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Controller
          name={anchorName}
          control={control}
          render={({ field, fieldState: { error } }) => (
            <AnchorKeyInput
              label={t('announcement.fields.anchor')}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={!!error}
              helperText={error?.message ?? t('announcement.anchor-help')}
            />
          )}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
        <Field.Select name={placementName} label={t('announcement.fields.placement')} clearable>
          {placements.map((placement) => (
            <MenuItem key={placement} value={placement}>
              {catalogLabel(t, 'placement', placement)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, md: 2 }}>
        <Button
          fullWidth
          size="large"
          variant="soft"
          startIcon={<Crosshair size={16} />}
          onClick={onPick}
        >
          {t('announcement.pick-position')}
        </Button>
      </Grid>
    </>
  );
};
