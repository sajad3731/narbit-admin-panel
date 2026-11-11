import type { GiftCardDiscountCodeOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';
import type { FieldErrors } from 'react-hook-form';
import type { DiscountFormValues } from '../schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Button, Grid, Stack } from '@mui/material';

import { Form } from '@/components/hook-form';

import {
  useCreateDiscountCode,
  useUpdateDiscountCode,
} from '@/domains/gift-cards/hooks/useDiscountCodes';
import { getErrorCode, getMessage, getStatus } from '@/domains/gift-cards/utils/api-errors';
import { DISCOUNT_GONE_CODES } from '@/domains/gift-cards/utils/discount-rules';
import { useTranslate } from '@/locales';
import { RouterLink } from '@/routes/components';
import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import {
  getServerErrorFields,
  toCreateDiscountPayload,
  toDiscountFormValues,
  toDiscountPayload,
} from '../form-mapper';
import { discountFormDefaults, getDiscountSchema } from '../schema';
import { DISCOUNT_TAB, discountPath } from '../utils';
import {
  AudienceSection,
  AvailabilitySection,
  BasicsSection,
  ConditionsSection,
  fieldAnchorId,
  LimitsSection,
  ScopeSection,
  ValueSection,
} from './form-sections';
import { FormSummary } from './form-summary';

// ----------------------------------------------------------------------

/** The form's fields top to bottom, so "the first invalid one" means the first on screen. */
const FIELD_ORDER: (keyof DiscountFormValues)[] = [
  'code',
  'title',
  'description',
  'discount_percent',
  'max_discount_irr',
  'target_type',
  'started_at',
  'expires_at',
  'max_uses_per_user',
  'max_users',
  'min_order_irr',
  'user_conditions',
  'country_codes',
  'gift_card_brand_uuids',
  'audience_type',
];

/**
 * Brings a field into view and puts the cursor in it. Pickers, autocompletes and the
 * condition rows have no input carrying the field's name, so they are found by anchor.
 */
const revealField = (name: string) => {
  const target =
    document.querySelector<HTMLElement>(`[name="${name}"]`) ??
    document.getElementById(fieldAnchorId(name));
  if (!target) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
  const focusable = target.matches('input, textarea')
    ? target
    : target.querySelector<HTMLElement>('input, textarea, button');
  focusable?.focus({ preventScroll: true });
};

interface DiscountFormProps {
  /** The code being edited; absent on create. */
  code?: GiftCardDiscountCodeOutputDTOV1;
}

/**
 * One form for create and edit. Edit sends every field: the PUT replaces the record, so
 * a field the form left out would be wiped.
 */
export const DiscountForm: FC<DiscountFormProps> = ({ code }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();
  const isEdit = Boolean(code);

  const archivedBrandIds = useMemo(
    () =>
      (code?.brands ?? [])
        .filter((brand) => brand.is_archived)
        .map((brand) => brand.gift_card_brand_uuid),
    [code]
  );
  const schema = useMemo(
    () => getDiscountSchema(t, { isEdit, archivedBrandIds }),
    [t, isEdit, archivedBrandIds]
  );

  const methods = useForm<DiscountFormValues>({
    // Errors appear once a field is left, not while it is still being typed.
    mode: 'onTouched',
    resolver: zodResolver(schema as any),
    defaultValues: code ? toDiscountFormValues(code) : discountFormDefaults,
  });

  const create = useCreateDiscountCode();
  const update = useUpdateDiscountCode();
  const saving = create.isPending || update.isPending;

  const backHref = code
    ? discountPath(code.gift_card_discount_code_uuid)
    : paths.giftCards.discountCodes;

  const onInvalid = (errors: FieldErrors<DiscountFormValues>) => {
    const first = FIELD_ORDER.find((name) => errors[name]);
    if (first) revealField(first);
  };

  const onSubmit = async (values: DiscountFormValues) => {
    try {
      const saved = code
        ? await update.mutateAsync({
            id: code.gift_card_discount_code_uuid,
            data: toDiscountPayload(values),
          })
        : await create.mutateAsync(toCreateDiscountPayload(values));

      toast.success(tMessages('gift-card.saved'));
      // A new code for specific users is useless until its list is uploaded.
      const next = !code && saved.audience_type === 'SPECIFIC' ? DISCOUNT_TAB.audience : undefined;
      push(discountPath(saved.gift_card_discount_code_uuid, next));
    } catch (error) {
      // Anything else was already toasted, by the interceptor or by the mutation (404).
      const status = getStatus(error);
      if (status !== 400 && status !== 409) return;

      const message = getMessage(error) ?? tMessages('errors.default');

      if (DISCOUNT_GONE_CODES.has(getErrorCode(error) ?? '')) {
        toast.error(message);
        push(paths.giftCards.discountCodes);
        return;
      }

      const fields = getServerErrorFields(error, values);
      if (!fields.length) {
        toast.error(message);
        return;
      }
      fields.forEach((field) => methods.setError(field, { type: 'server', message }));
      revealField(fields[0]);
    }
  };

  return (
    <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit, onInvalid)}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            <BasicsSection isEdit={isEdit} />
            <ValueSection />
            <AvailabilitySection />
            <LimitsSection />
            <ConditionsSection />
            <ScopeSection code={code} archivedBrandIds={archivedBrandIds} />
            <AudienceSection />
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <FormSummary
            actions={
              <Stack direction="row" spacing={1.5}>
                <Button
                  fullWidth
                  component={RouterLink}
                  href={backHref}
                  variant="outlined"
                  color="inherit"
                  disabled={saving}
                >
                  {t('gift-card.actions.cancel')}
                </Button>
                <Button fullWidth type="submit" variant="contained" loading={saving}>
                  {t(isEdit ? 'gift-card.actions.save' : 'gift-card.discount.form.submit-create')}
                </Button>
              </Stack>
            }
          />
        </Grid>
      </Grid>
    </Form>
  );
};
