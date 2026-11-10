import type { FC } from 'react';
import type { AnnouncementFormValues } from '../../schema';
import type { AnnouncementCatalogDTO } from '@/domains/announcements/api/types';

import { CirclePlus, Trash2 } from 'lucide-react';
import { useWatch, useFieldArray, useFormContext } from 'react-hook-form';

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
import { AnnouncementActionStyleType } from '@/domains/announcements/api/types';

import { Field } from '@/components/hook-form';

import { catalogLabel } from '../../constants';
import { SectionCard } from './section-card';
import { MAX_ACTIONS, emptyAction, ACTION_LABEL_MAX_LENGTH } from '../../schema';

// ----------------------------------------------------------------------

type Props = { catalog: AnnouncementCatalogDTO | undefined };

export const ActionsSection: FC<Props> = ({ catalog }) => {
  const { t } = useTranslate('common');
  const { control, getValues, setValue, formState } = useFormContext<AnnouncementFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'actions' });

  const type = useWatch({ control, name: 'announcement_type' });
  const max = MAX_ACTIONS[type];
  const rootError = (formState.errors.actions as { message?: string } | undefined)?.message;

  const commands = catalog?.command_types ?? [];

  /** A new command gets exactly its catalog params; same-named values survive. */
  const onCommandChange = (index: number, commandType: string) => {
    const schema = commands.find((c) => c.command_type === commandType)?.params_schema ?? {};
    const previous = getValues(`actions.${index}.command_params`) ?? {};
    // Field.Select spreads our onChange over its own, so the value is set here.
    setValue(`actions.${index}.command_type`, commandType, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue(
      `actions.${index}.command_params`,
      Object.fromEntries(Object.keys(schema).map((key) => [key, previous[key] ?? ''])),
      { shouldDirty: true }
    );
  };

  return (
    <SectionCard
      section="actions"
      title={t('announcement.sections.actions')}
      subtitle={t('announcement.actions-limit', { count: max })}
      action={
        <Tooltip
          title={fields.length >= max ? t('announcement.actions-limit', { count: max }) : ''}
        >
          <span>
            <Button
              size="small"
              variant="outlined"
              startIcon={<CirclePlus size={16} />}
              disabled={fields.length >= max}
              onClick={() => append(emptyAction())}
            >
              {t('announcement.add-action')}
            </Button>
          </span>
        </Tooltip>
      }
    >
      {fields.length === 0 && (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('announcement.no-actions')}
        </Typography>
      )}
      {rootError && (
        <FormHelperText error role="alert" sx={{ mb: 1 }}>
          {rootError}
        </FormHelperText>
      )}

      <Stack spacing={2}>
        {fields.map((item, index) => (
          <ActionRow
            key={item.id}
            index={index}
            catalog={catalog}
            onCommandChange={onCommandChange}
            onRemove={() => remove(index)}
          />
        ))}
      </Stack>
    </SectionCard>
  );
};

// ----------------------------------------------------------------------

type RowProps = {
  index: number;
  catalog: AnnouncementCatalogDTO | undefined;
  onCommandChange: (index: number, commandType: string) => void;
  onRemove: () => void;
};

const ActionRow: FC<RowProps> = ({ index, catalog, onCommandChange, onRemove }) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext<AnnouncementFormValues>();
  const commandType = useWatch({ control, name: `actions.${index}.command_type` });
  const paramsSchema =
    catalog?.command_types.find((c) => c.command_type === commandType)?.params_schema ?? {};

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" sx={{ mb: 2, alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle2">{t('announcement.action-n', { n: index + 1 })}</Typography>
        <Tooltip title={t('announcement.remove-action')}>
          <IconButton
            size="small"
            color="error"
            aria-label={t('announcement.remove-action')}
            onClick={onRemove}
          >
            <Trash2 size={16} />
          </IconButton>
        </Tooltip>
      </Stack>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Field.Text
            name={`actions.${index}.label`}
            label={t('announcement.fields.action-label')}
            required
            slotProps={{ htmlInput: { maxLength: ACTION_LABEL_MAX_LENGTH } }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Field.Select
            name={`actions.${index}.style_type`}
            label={t('announcement.fields.action-style')}
          >
            {Object.values(AnnouncementActionStyleType).map((style) => (
              <MenuItem key={style} value={style}>
                {catalogLabel(t, 'style', style)}
              </MenuItem>
            ))}
          </Field.Select>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Field.Select
            name={`actions.${index}.command_type`}
            label={t('announcement.fields.action-command')}
            required
            onChange={(event) => onCommandChange(index, String(event.target.value))}
          >
            {(catalog?.command_types ?? []).map(({ command_type }) => (
              <MenuItem key={command_type} value={command_type}>
                {catalogLabel(t, 'command', command_type)}
              </MenuItem>
            ))}
          </Field.Select>
        </Grid>
        {Object.entries(paramsSchema).map(([param, hint]) => (
          <Grid key={param} size={{ xs: 12 }}>
            <Field.Text
              name={`actions.${index}.command_params.${param}`}
              label={t(`announcement.param.${param}`, { defaultValue: param })}
              helperText={hint}
              required
              dir="ltr"
              placeholder={param === 'path' ? '/deposit' : param === 'url' ? 'https://' : undefined}
            />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
};
