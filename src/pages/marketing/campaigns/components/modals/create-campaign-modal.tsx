import type { CampaignType, CurrencyType, NotificationType } from '@/api/generated/api';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
} from '@mui/material';

import { useTranslate } from '@/locales';

import { useCreateCampaign } from '@/domains/marketing/hooks/useCreateCampaign';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';

import { CampaignStatusType } from '@/api/generated/api';
import {
  GIFT_AUDIENCE_GROUP,
  GIFT_EXISTING_USER_SCOPE,
  GIFT_NEW_USER_SCOPE,
} from '@/constants/selects';
import {
  GiftAudienceGroup,
  GiftExistingUserScope,
  GiftNewUserScope,
  toCampaignAudienceType,
} from '@/types/gift-code.types';

import { CAMPAIGN_REWARD_MODE, CAMPAIGN_TYPE } from '../../constants';
import { campaignDefaults, getCampaignSchema, type CampaignFormValues } from '../../schema';
import { CampaignRewardMode, toTargetNumber } from '../../types';
import {
  CampaignActionRow,
  CampaignAudienceUpload,
  CampaignNotificationRow,
  CampaignSwitchRow,
} from './campaign-form-fields';

interface CreateCampaignModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Creates a referral campaign. Two choices shift what the rest of the form
 * asks for: the reward mode decides whether there is an invite target to reach,
 * and the audience select unfolds into a scope, then into a UTM name or a CSV.
 */
export const CreateCampaignModal: FC<CreateCampaignModalProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { mutateAsync, isPending } = useCreateCampaign();

  const methods = useForm<CampaignFormValues>({
    resolver: zodResolver(getCampaignSchema(t) as any),
    defaultValues: campaignDefaults,
  });

  const rewardMode = useWatch({ control: methods.control, name: 'rewardMode' });
  const audienceGroup = useWatch({ control: methods.control, name: 'audienceGroup' });
  const newUserScope = useWatch({ control: methods.control, name: 'newUserScope' });
  const existingUserScope = useWatch({ control: methods.control, name: 'existingUserScope' });

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(campaignDefaults);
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
        name: values.name,
        description: values.description,
        campaign_type: values.campaign_type as CampaignType,
        // The form asks the mode and the count separately; the endpoint takes
        // one number, where 0 means "pay out on every referral".
        target_number: toTargetNumber(
          values.rewardMode as CampaignRewardMode,
          values.target_number ?? ''
        ),
        started_at: dayjs(values.started_at as string).toISOString(),
        ended_at: dayjs(values.ended_at as string).toISOString(),
        currency_type: values.currency_type as CurrencyType,
        referee_reward: values.referee_reward as string,
        referrer_reward: values.referrer_reward as string,
        max_reward_amount: values.max_reward_amount as string,
        usage_limit_amount: values.usage_limit_amount as string,
        status_type: values.isActive ? CampaignStatusType.ACTIVE : CampaignStatusType.INACTIVE,
        audience_type: audienceType,
        condition_action_type: values.condition_action_type || null,
        notification_type: values.sendNotification
          ? ((values.notification_type || null) as NotificationType | null)
          : null,
        utm_campaign: audienceType === 'UTM' ? (values.utm_campaign ?? null) : null,
        audience_file: audienceType === 'SPECIFIC' ? (values.audience_file ?? null) : null,
      });

      toast.success(tMessages('campaign.created'));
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
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      slotProps={{ paper: { sx: { width: '100%' } } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('campaign.create-title')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid size={12}>
              <Field.Text name="name" label={t('campaign.name')} required />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="description"
                label={t('campaign.description')}
                multiline
                minRows={2}
                maxRows={4}
                required
              />
            </Grid>
            <Grid size={12}>
              <Field.Select name="campaign_type" label={t('campaign.campaign-type')}>
                {CAMPAIGN_TYPE.map(({ label, value }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
            <Grid size={12}>
              <Field.Select name="rewardMode" label={t('campaign.reward-mode')}>
                {CAMPAIGN_REWARD_MODE.map(({ label, value }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
            {/* Nothing pays out until the referrer reaches this many invites. */}
            {rewardMode === CampaignRewardMode.INVITE_TARGET && (
              <Grid size={12}>
                <Field.Text
                  name="target_number"
                  type="number"
                  label={t('campaign.invite-target')}
                  required
                />
              </Grid>
            )}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.DateTimePicker
                name="started_at"
                label={t('gift.start-date')}
                slotProps={{ textField: { fullWidth: true, required: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.DateTimePicker
                name="ended_at"
                label={t('gift.end-date')}
                slotProps={{ textField: { fullWidth: true, required: true } }}
              />
            </Grid>
            <Grid size={12}>
              <CurrenciesAutoComplete
                name="currency_type"
                label={t('currency')}
                valueKey="code"
                slotProps={{ textField: { required: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="referee_reward"
                type="number"
                label={t('campaign.referee-reward')}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="referrer_reward"
                type="number"
                label={t('campaign.referrer-reward')}
                required
              />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="max_reward_amount"
                type="number"
                label={t('campaign.referrer-cap')}
                required
              />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="usage_limit_amount"
                type="number"
                label={t('campaign.budget-cap')}
                required
              />
            </Grid>

            <CampaignActionRow />
            <CampaignNotificationRow />
            <CampaignSwitchRow name="isActive" label={t('status')} />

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
                  <CampaignAudienceUpload
                    name="audience_file"
                    onDelete={() =>
                      methods.setValue('audience_file', null, { shouldValidate: true })
                    }
                  />
                </Grid>
              )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Button variant="outlined" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={isPending}>
              {t('campaign.create')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
