import type { GiftCardDiscountCodeOutputDTOV1 } from '@/api/generated/api';
import type { FC, ReactNode } from 'react';
import type { DiscountFormValues } from '../schema';

import { CirclePlus, Shuffle, Trash2 } from 'lucide-react';
import { useFieldArray, useFormContext, useFormState, useWatch } from 'react-hook-form';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import { Field } from '@/components/hook-form';

import {
  DISCOUNT_AUDIENCES,
  DISCOUNT_TARGETS,
  DISCOUNT_USER_ACTIONS,
} from '@/domains/gift-cards/constants';
import { generateDiscountCode } from '@/domains/gift-cards/utils/discount-rules';
import { useTranslate } from '@/locales';
import { fNumber, rialToToman } from '@/utils/number';

import { emptyCondition } from '../schema';
import { BrandPicker, CountryPicker } from './scope-pickers';

// ----------------------------------------------------------------------

/** Anchor a refused save scrolls to, for fields with no plain `name`d input of their own. */
export const fieldAnchorId = (name: string) => `discount-field-${name}`;

interface SectionProps {
  title: string;
  subheader?: string;
  children: ReactNode;
}

const Section: FC<SectionProps> = ({ title, subheader, children }) => (
  <Card component="section" aria-label={title}>
    <CardHeader
      title={title}
      subheader={subheader}
      slotProps={{ title: { variant: 'subtitle1' }, subheader: { variant: 'body2' } }}
    />
    <CardContent>{children}</CardContent>
  </Card>
);

/**
 * A unit at the end of a number field. The label stays floated: at rest it would sit
 * on top of the unit, which a number input draws on the side the label starts from.
 */
const adornment = (text: string) => ({
  input: { endAdornment: <InputAdornment position="end">{text}</InputAdornment> },
  inputLabel: { shrink: true },
});

/** A rial amount with its toman reading underneath: admins think in toman, the API in rial. */
const RialField: FC<{
  name: 'max_discount_irr' | 'min_order_irr';
  label: string;
  empty: string;
}> = ({ name, label, empty }) => {
  const { t } = useTranslate('common');
  const value = useWatch<DiscountFormValues, typeof name>({ name });

  return (
    <Field.Text
      name={name}
      type="number"
      label={label}
      slotProps={adornment(t('gift-card.discount.form.rial-unit'))}
      helperText={
        Number(value) > 0
          ? t('gift-card.discount.form.toman-hint', {
              amount: fNumber(rialToToman(value), { maximumFractionDigits: 1 }),
            })
          : empty
      }
    />
  );
};

// ----------------------------------------------------------------------

export const BasicsSection: FC<{ isEdit: boolean }> = ({ isEdit }) => {
  const { t } = useTranslate('common');
  const { setValue } = useFormContext<DiscountFormValues>();

  return (
    <Section title={t('gift-card.discount.form.basics')}>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Field.Text
            name="code"
            label={t('gift-card.discount.fields.code')}
            disabled={isEdit}
            required={!isEdit}
            helperText={t(
              isEdit ? 'gift-card.discount.form.code-locked' : 'gift-card.discount.form.code-help'
            )}
            slotProps={{
              htmlInput: {
                dir: 'ltr',
                maxLength: 32,
                spellCheck: false,
                style: {
                  textTransform: 'uppercase',
                  fontFamily: 'monospace',
                  letterSpacing: '0.04em',
                },
              },
              input: {
                endAdornment: !isEdit && (
                  <InputAdornment position="end">
                    <Tooltip title={t('gift-card.discount.form.generate')}>
                      <IconButton
                        edge="end"
                        aria-label={t('gift-card.discount.form.generate')}
                        onClick={() =>
                          setValue('code', generateDiscountCode(), {
                            shouldDirty: true,
                            shouldValidate: true,
                          })
                        }
                      >
                        <Shuffle size={18} />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Field.Text
            name="title"
            label={t('gift-card.discount.fields.title')}
            required
            helperText={t('gift-card.discount.form.title-help')}
            slotProps={{ htmlInput: { maxLength: 255 } }}
          />
        </Grid>
        <Grid size={12}>
          <Field.Text
            name="description"
            label={t('gift-card.discount.fields.description')}
            multiline
            minRows={2}
            helperText={t('gift-card.discount.form.description-help')}
            slotProps={{ htmlInput: { maxLength: 1000 } }}
          />
        </Grid>
        <Grid size={12}>
          <Field.Switch
            name="is_active"
            label={t('gift-card.fields.enabled')}
            helperText={t('gift-card.discount.form.status-help')}
          />
        </Grid>
      </Grid>
    </Section>
  );
};

// ----------------------------------------------------------------------

export const ValueSection: FC = () => {
  const { t } = useTranslate('common');
  const target = useWatch<DiscountFormValues, 'target_type'>({ name: 'target_type' });

  return (
    <Section title={t('gift-card.discount.form.value')}>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Field.Text
            name="discount_percent"
            type="number"
            required
            label={t('gift-card.discount.fields.percent')}
            slotProps={adornment('٪')}
            helperText={t(`gift-card.discount.form.percent-help.${target}`)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <RialField
            name="max_discount_irr"
            label={t('gift-card.discount.fields.max-discount')}
            empty={t('gift-card.discount.form.max-discount-help')}
          />
        </Grid>
        <Grid size={12}>
          <Field.RadioGroup
            row
            name="target_type"
            label={t('gift-card.discount.fields.target')}
            options={DISCOUNT_TARGETS.map((value) => ({
              value,
              label: t(`gift-card.discount.form.target.${value}`),
            }))}
            helperText={t(`gift-card.discount.form.target-help.${target}`)}
          />
        </Grid>
      </Grid>
    </Section>
  );
};

// ----------------------------------------------------------------------

export const AvailabilitySection: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Section
      title={t('gift-card.discount.form.availability')}
      subheader={t('gift-card.discount.form.tehran-time')}
    >
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }} id={fieldAnchorId('started_at')}>
          <Field.DateTimePicker
            name="started_at"
            label={t('gift-card.discount.fields.started-at')}
            clearable
            slotProps={{
              textField: {
                fullWidth: true,
                helperText: t('gift-card.discount.form.started-at-help'),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }} id={fieldAnchorId('expires_at')}>
          <Field.DateTimePicker
            name="expires_at"
            label={t('gift-card.discount.fields.expires-at')}
            clearable
            slotProps={{
              textField: {
                fullWidth: true,
                helperText: t('gift-card.discount.form.expires-at-help'),
              },
            }}
          />
        </Grid>
      </Grid>
    </Section>
  );
};

// ----------------------------------------------------------------------

export const LimitsSection: FC = () => {
  const { t } = useTranslate('common');
  const unlimited = t('gift-card.discount.form.unlimited-help');

  return (
    <Section title={t('gift-card.discount.form.limits')}>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Field.Text
            name="max_uses_per_user"
            type="number"
            label={t('gift-card.discount.fields.uses-per-user')}
            helperText={unlimited}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Field.Text
            name="max_users"
            type="number"
            label={t('gift-card.discount.fields.max-users')}
            helperText={unlimited}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <RialField
            name="min_order_irr"
            label={t('gift-card.discount.fields.min-order')}
            empty={t('gift-card.discount.form.min-order-help')}
          />
        </Grid>
        <Grid size={12}>
          <Field.Switch
            name="is_first_order_only"
            label={t('gift-card.discount.fields.first-order')}
            helperText={t('gift-card.discount.form.first-order-help')}
          />
        </Grid>
      </Grid>
    </Section>
  );
};

// ----------------------------------------------------------------------

/** Each action once, so a row's menu offers its own action plus the ones no other row took. */
export const ConditionsSection: FC = () => {
  const { t } = useTranslate('common');
  const { control } = useFormContext<DiscountFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: 'user_conditions' });
  const conditions = useWatch({ control, name: 'user_conditions' });
  const { errors } = useFormState({ control, name: 'user_conditions' });

  const taken = (conditions ?? []).map((condition) => condition?.action_type);
  // A refused save lands here: the server names the rule, not the row.
  const sectionError = errors.user_conditions?.message ?? errors.user_conditions?.root?.message;

  return (
    <Section
      title={t('gift-card.discount.form.conditions')}
      subheader={t('gift-card.discount.form.conditions-help')}
    >
      <Stack spacing={2} id={fieldAnchorId('user_conditions')}>
        {!fields.length && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('gift-card.discount.form.conditions-empty')}
          </Typography>
        )}

        {fields.map((field, index) => (
          <Grid
            key={field.id}
            container
            spacing={2}
            sx={{ alignItems: 'flex-start' }}
            role="group"
            aria-label={t('gift-card.discount.form.condition-row', { number: index + 1 })}
          >
            <Grid size={{ xs: 12, md: 4 }}>
              <Field.Select
                name={`user_conditions.${index}.action_type`}
                label={t('gift-card.discount.fields.action')}
                required
              >
                {DISCOUNT_USER_ACTIONS.filter(
                  (action) => action === taken[index] || !taken.includes(action)
                ).map((action) => (
                  <MenuItem key={action} value={action}>
                    {t(`gift-card.discount.action.${action}`)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
              <Field.DateTimePicker
                name={`user_conditions.${index}.from_at`}
                label={t('gift-card.discount.fields.from-at')}
                clearable
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
              <Field.DateTimePicker
                name={`user_conditions.${index}.to_at`}
                label={t('gift-card.discount.fields.to-at')}
                clearable
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 1 }} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Tooltip title={t('gift-card.discount.form.remove-condition')}>
                <IconButton
                  color="error"
                  aria-label={t('gift-card.discount.form.remove-condition')}
                  onClick={() => remove(index)}
                  sx={{ mt: 1 }}
                >
                  <Trash2 size={18} />
                </IconButton>
              </Tooltip>
            </Grid>
          </Grid>
        ))}

        {sectionError && (
          <FormHelperText error role="alert">
            {sectionError}
          </FormHelperText>
        )}

        <Box>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<CirclePlus size={18} />}
            disabled={fields.length >= DISCOUNT_USER_ACTIONS.length}
            onClick={() => append(emptyCondition)}
          >
            {t('gift-card.discount.form.add-condition')}
          </Button>
        </Box>
      </Stack>
    </Section>
  );
};

// ----------------------------------------------------------------------

interface ScopeSectionProps {
  code?: GiftCardDiscountCodeOutputDTOV1;
  archivedBrandIds: readonly string[];
}

export const ScopeSection: FC<ScopeSectionProps> = ({ code, archivedBrandIds }) => {
  const { t } = useTranslate('common');
  const { setValue } = useFormContext<DiscountFormValues>();
  const brandIds = useWatch<DiscountFormValues, 'gift_card_brand_uuids'>({
    name: 'gift_card_brand_uuids',
  });
  const hasArchived = brandIds.some((id) => archivedBrandIds.includes(id));

  return (
    <Section title={t('gift-card.discount.form.scope')}>
      <Stack spacing={2.5}>
        <Alert severity="info" variant="outlined">
          {t('gift-card.discount.form.scope-help')}
        </Alert>

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }} id={fieldAnchorId('country_codes')}>
            <CountryPicker
              name="country_codes"
              label={t('gift-card.discount.fields.countries')}
              helperText={t('gift-card.discount.form.countries-help')}
              selected={code?.country_codes}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }} id={fieldAnchorId('gift_card_brand_uuids')}>
            <BrandPicker
              name="gift_card_brand_uuids"
              label={t('gift-card.discount.fields.brands')}
              helperText={t('gift-card.discount.form.brands-help')}
              selected={code?.brands}
            />
          </Grid>
        </Grid>

        {hasArchived && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() =>
                  setValue(
                    'gift_card_brand_uuids',
                    brandIds.filter((id) => !archivedBrandIds.includes(id)),
                    { shouldDirty: true, shouldValidate: true }
                  )
                }
              >
                {t('gift-card.discount.form.remove-archived')}
              </Button>
            }
          >
            {t('gift-card.discount.form.archived-help')}
          </Alert>
        )}
      </Stack>
    </Section>
  );
};

// ----------------------------------------------------------------------

export const AudienceSection: FC = () => {
  const { t } = useTranslate('common');
  const audience = useWatch<DiscountFormValues, 'audience_type'>({ name: 'audience_type' });

  return (
    <Section title={t('gift-card.discount.form.audience')}>
      <Stack spacing={2}>
        <Field.RadioGroup
          row
          name="audience_type"
          options={DISCOUNT_AUDIENCES.map((value) => ({
            value,
            label: t(`gift-card.discount.audience.${value}`),
          }))}
        />
        {audience === 'SPECIFIC' && (
          <Alert severity="info" variant="outlined">
            {t('gift-card.discount.form.audience-help')}
          </Alert>
        )}
      </Stack>
    </Section>
  );
};
