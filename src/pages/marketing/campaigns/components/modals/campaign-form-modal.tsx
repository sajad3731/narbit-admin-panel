import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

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

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';

import {
  GIFT_AUDIENCE_GROUP,
  GIFT_EXISTING_USER_SCOPE,
  GIFT_NEW_USER_SCOPE,
} from '@/constants/selects';
import {
  GiftAudienceGroup,
  GiftExistingUserScope,
  GiftNewUserScope,
} from '@/types/gift-code.types';

import { CAMPAIGN_KIND, CAMPAIGN_REWARD_MODE } from '../../constants';
import { campaignDefaults, getCampaignSchema, type CampaignFormValues } from '../../schema';
import { CampaignRewardMode } from '../../types';
import {
  CampaignActionRow,
  CampaignAudienceUpload,
  CampaignSwitchRow,
} from './campaign-form-fields';

interface CampaignFormModalProps {
  open: boolean;
  onClose: () => void;
  /**
   * Editing only opens up what a running campaign may still change — the
   * window, the two ceilings and the two toggles. Everything the payouts were
   * computed against stays read-only.
   */
  mode?: 'create' | 'edit';
}

/**
 * Creates a campaign, or reopens one for editing. Both are the same form: the
 * two selects at the top decide what the rest of it asks for — an invite
 * target only for the mode that has one, and an audience that unfolds into a
 * UTM name or a CSV of users.
 */
export const CampaignFormModal: FC<CampaignFormModalProps> = ({
  open,
  onClose,
  mode = 'create',
}) => {
  const { t } = useTranslate('common');
  const isEdit = mode === 'edit';

  const methods = useForm<CampaignFormValues>({
    resolver: zodResolver(getCampaignSchema(t) as any),
    defaultValues: campaignDefaults,
  });

  const rewardMode = useWatch({ control: methods.control, name: 'reward_mode' });
  const audienceGroup = useWatch({ control: methods.control, name: 'audienceGroup' });
  const newUserScope = useWatch({ control: methods.control, name: 'newUserScope' });
  const existingUserScope = useWatch({ control: methods.control, name: 'existingUserScope' });

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(campaignDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(() => {
    onClose();
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      slotProps={{ paper: { sx: { width: '100%' } } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t(isEdit ? 'campaign.edit-title' : 'campaign.create-title')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid size={12}>
              <Field.Text name="name" label={t('campaign.name')} disabled={isEdit} required />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="description"
                label={t('campaign.description')}
                disabled={isEdit}
                multiline
                minRows={2}
                maxRows={4}
              />
            </Grid>
            <Grid size={12}>
              <Field.Select
                name="campaign_type"
                label={t('campaign.campaign-type')}
                disabled={isEdit}
              >
                {CAMPAIGN_KIND.map(({ label, value }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
            <Grid size={12}>
              <Field.Select name="reward_mode" label={t('campaign.reward-mode')} disabled={isEdit}>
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
                  name="invite_target_count"
                  type="number"
                  label={t('campaign.invite-target')}
                  disabled={isEdit}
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
                disabled={isEdit}
                slotProps={{ textField: { required: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="referee_reward_amount"
                type="number"
                label={t('campaign.referee-reward')}
                disabled={isEdit}
                required
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="referrer_reward_amount"
                type="number"
                label={t('campaign.referrer-reward')}
                disabled={isEdit}
                required
              />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="referrer_limit_amount"
                type="number"
                label={t('campaign.referrer-cap')}
                required
              />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="budget_limit_amount"
                type="number"
                label={t('campaign.budget-cap')}
                required
              />
            </Grid>

            <CampaignActionRow disabled={isEdit} />
            <CampaignSwitchRow name="sendNotification" label={t('gift.send-notification')} />
            <CampaignSwitchRow name="isActive" label={t('status')} />

            {/* -------- Audience: group, then scope, then what the scope needs -------- */}
            <Grid size={12}>
              <Field.Select name="audienceGroup" label={t('users')} disabled={isEdit}>
                {GIFT_AUDIENCE_GROUP.map(({ label, value }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
            {audienceGroup === GiftAudienceGroup.NEW && (
              <Grid size={12}>
                <Field.Select
                  name="newUserScope"
                  label={t('gift.audience-groups.NEW')}
                  disabled={isEdit}
                >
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
                  <Field.Text
                    name="utm_campaign"
                    label={t('gift.utm-campaign')}
                    disabled={isEdit}
                    required
                  />
                </Grid>
              )}
            {audienceGroup === GiftAudienceGroup.EXISTING && (
              <Grid size={12}>
                <Field.Select
                  name="existingUserScope"
                  label={t('gift.audience-groups.EXISTING')}
                  disabled={isEdit}
                >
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
            <Button variant="contained" type="submit">
              {t('campaign.create')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
