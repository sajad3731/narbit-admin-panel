import type { CurrencyType, NotificationType } from '@/api/generated/api';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { Button, DialogActions, DialogContent, Grid, MenuItem, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { useCreateStaticGiftCodeCampaign } from '@/domains/marketing/hooks/useCreateStaticGiftCodeCampaign';

import { Field, Form } from '@/components/hook-form';

import { CampaignStatusType, GiftCodeVariantType } from '@/api/generated/api';
import {
  GIFT_AUDIENCE_GROUP,
  GIFT_CODE_VARIANT,
  GIFT_EXISTING_USER_SCOPE,
  GIFT_NEW_USER_SCOPE,
} from '@/constants/selects';
import {
  GiftAudienceGroup,
  GiftExistingUserScope,
  GiftNewUserScope,
  toCampaignAudienceType,
} from '@/types/gift-code.types';

import {
  getStaticCampaignSchema,
  staticCampaignDefaults,
  type StaticCampaignFormValues,
} from '../../schema';
import {
  GiftActionRow,
  GiftAudienceUpload,
  GiftDateFields,
  GiftNotificationRow,
  GiftRewardFields,
  GiftSponsorField,
  GiftSwitchRow,
  GiftUsageLimitField,
} from './gift-form-fields';

interface StaticCampaignFormProps {
  open: boolean;
  onClose: () => void;
}

/**
 * One shared code everybody types in. What it asks for shifts with two choices:
 * a SOCIAL code also carries an equivalent code (and may skip the action), and
 * the audience select unfolds into a scope, then into a UTM name or a CSV.
 */
export const StaticCampaignForm: FC<StaticCampaignFormProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { mutateAsync, isPending } = useCreateStaticGiftCodeCampaign();

  const methods = useForm<StaticCampaignFormValues>({
    resolver: zodResolver(getStaticCampaignSchema(t) as any),
    defaultValues: staticCampaignDefaults,
  });

  const variantType = useWatch({ control: methods.control, name: 'variant_type' });
  const audienceGroup = useWatch({ control: methods.control, name: 'audienceGroup' });
  const newUserScope = useWatch({ control: methods.control, name: 'newUserScope' });
  const existingUserScope = useWatch({ control: methods.control, name: 'existingUserScope' });

  const isSocial = variantType === GiftCodeVariantType.SOCIAL;

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(staticCampaignDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(async (values) => {
    const audienceType = toCampaignAudienceType(
      values.audienceGroup as GiftAudienceGroup,
      values.newUserScope as GiftNewUserScope | '',
      values.existingUserScope as GiftExistingUserScope | ''
    );

    try {
      const result = await mutateAsync({
        code: values.code,
        name: values.name,
        description: values.description || null,
        variant_type: values.variant_type as GiftCodeVariantType,
        currency_type: values.currency_type as CurrencyType,
        reward_amount: values.reward_amount as string,
        usage_limit_amount: values.usage_limit_amount as string,
        started_at: dayjs(values.started_at as string).toISOString(),
        ended_at: dayjs(values.ended_at as string).toISOString(),
        status_type: values.isActive ? CampaignStatusType.ACTIVE : CampaignStatusType.INACTIVE,
        audience_type: audienceType,
        equivalent_code: isSocial ? (values.equivalent_code ?? null) : null,
        condition_action_type: values.hasAction ? values.condition_action_type || null : null,
        notification_type: values.sendNotification
          ? ((values.notification_type || null) as NotificationType | null)
          : null,
        utm_campaign: audienceType === 'UTM' ? (values.utm_campaign ?? null) : null,
        sponsor_user_uuid: values.sponsor_user_uuid || null,
        audience_file: audienceType === 'SPECIFIC' ? (values.audience_file ?? null) : null,
      });

      toast.success(tMessages('gift.created'));
      // Rows the CSV named but the backend couldn't match to an account. The
      // campaign is created either way, so this is a warning, not a failure.
      if (result.unresolved_audience_rows?.length) {
        toast.warning(
          tMessages('gift.unresolved-rows', { count: result.unresolved_audience_rows.length })
        );
      }
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <DialogContent>
        <Grid container spacing={2} sx={{ pt: 3 }}>
          <Grid size={12}>
            <Field.Text name="name" label={t('gift.name')} required />
          </Grid>
          <Grid size={12}>
            <Field.Text
              name="description"
              label={t('gift.description')}
              multiline
              minRows={2}
              maxRows={4}
            />
          </Grid>
          <Grid size={12}>
            <Field.Select name="variant_type" label={t('gift.code-type')}>
              {GIFT_CODE_VARIANT.map(({ label, value }) => (
                <MenuItem key={value} value={value}>
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
          <Grid size={{ xs: 12, sm: isSocial ? 6 : 12 }}>
            <Field.Text name="code" label={t('gift.code')} required />
          </Grid>
          {isSocial && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text name="equivalent_code" label={t('gift.equivalent-code')} required />
            </Grid>
          )}

          <GiftRewardFields />
          <GiftUsageLimitField />
          <GiftDateFields />
          {/* Only a SOCIAL campaign is allowed to pay out with no action. */}
          <GiftActionRow lockedOn={!isSocial} />
          <GiftSponsorField />

          {/* -------- Audience: group, then scope, then what the scope needs -------- */}
          <Grid size={12}>
            <Field.Select name="audienceGroup" label={t('users')}>
              {GIFT_AUDIENCE_GROUP.map(({ label, value }) => (
                <MenuItem key={value} value={value}>
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
          {audienceGroup === GiftAudienceGroup.NEW && (
            <Grid size={12}>
              <Field.Select name="newUserScope" label={t('gift.audience-groups.NEW')}>
                {GIFT_NEW_USER_SCOPE.map(({ label, value }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
          )}
          {audienceGroup === GiftAudienceGroup.NEW &&
            newUserScope === GiftNewUserScope.UTM_CAMPAIGN && (
              <Grid size={12}>
                {/* Required as soon as the scope is UTM — same rule the schema
                    enforces, so the badge has to be there too. */}
                <Field.Text name="utm_campaign" label={t('gift.utm-campaign')} required />
              </Grid>
            )}
          {audienceGroup === GiftAudienceGroup.EXISTING && (
            <Grid size={12}>
              <Field.Select name="existingUserScope" label={t('gift.audience-groups.EXISTING')}>
                {GIFT_EXISTING_USER_SCOPE.map(({ label, value }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
          )}
          {audienceGroup === GiftAudienceGroup.EXISTING &&
            existingUserScope === GiftExistingUserScope.SPECIFIC && (
              <Grid size={12}>
                <GiftAudienceUpload
                  name="audience_file"
                  onDelete={() => methods.setValue('audience_file', null, { shouldValidate: true })}
                />
              </Grid>
            )}

          <GiftNotificationRow />
          <Grid size={12}>
            <GiftSwitchRow name="isActive" label={t('status')} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Button variant="outlined" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant="contained" type="submit" loading={isPending}>
            {t('submit')}
          </Button>
        </Stack>
      </DialogActions>
    </Form>
  );
};
