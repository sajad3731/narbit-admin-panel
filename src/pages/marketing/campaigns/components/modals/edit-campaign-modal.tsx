import type { CampaignActionType, NotificationType } from '@/api/generated/api';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
} from '@mui/material';

import { isTomanDisplayCurrency, transformValue } from '@/utils/number';

import { useTranslate } from '@/locales';

import { useCampaign } from '@/domains/marketing/hooks/useCampaign';
import { useUpdateCampaign } from '@/domains/marketing/hooks/useUpdateCampaign';

import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';

import { CampaignStatusType } from '@/api/generated/api';
import { audienceLabelKey } from '@/types/gift-code.types';

import {
  campaignEditDefaults,
  getCampaignEditSchema,
  type CampaignEditFormValues,
} from '../../schema';
import {
  CampaignActionRow,
  CampaignNotificationRow,
  CampaignSwitchRow,
} from './campaign-form-fields';

interface EditCampaignModalProps {
  open: boolean;
  onClose: () => void;
  campaignId: string | null;
}

/**
 * A campaign may still change when it ends, its budget, the announcement it
 * makes and whether it is active — and, until it starts, the action that
 * qualifies a referee. Everything else the dialog shows is what the payouts are
 * computed against — rendered disabled from the detail response for context
 * rather than registered as a form field, because the endpoint takes nothing else.
 */
export const EditCampaignModal: FC<EditCampaignModalProps> = ({ open, onClose, campaignId }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const { data: campaign, isLoading } = useCampaign(open ? (campaignId ?? undefined) : undefined);
  const { mutateAsync, isPending } = useUpdateCampaign();

  const methods = useForm<CampaignEditFormValues>({
    resolver: zodResolver(getCampaignEditSchema(t) as any),
    defaultValues: campaignEditDefaults,
  });

  // Hydrated once per campaign the dialog is opened on. A later refetch — on
  // window focus, or after the campaign changes under us — must not reset the
  // fields out from under an admin who is part-way through editing them.
  const hydratedFor = useRef<string | null>(null);

  // Hydrate from the detail response — it comes back in display units, the
  // same units the budget field is typed in.
  useEffect(() => {
    if (!open) {
      hydratedFor.current = null;
      return;
    }
    if (!campaign || hydratedFor.current === campaign.id) return;

    hydratedFor.current = campaign.id;
    methods.reset({
      // `Date`, not the ISO string: that is what the pickers hand back, and the
      // only shape both the jalali and dayjs adapters read the same way.
      ended_at: new Date(campaign.ended_at),
      usage_limit_amount: campaign.usage_limit_amount,
      hasAction: true,
      condition_action_type: campaign.condition_action_type ?? '',
      sendNotification: !!campaign.notification_type,
      notification_type: campaign.notification_type ?? '',
      isActive: campaign.status_type === CampaignStatusType.ACTIVE,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, campaign]);

  // The endpoint accepts a new qualifying action only before the campaign starts.
  const isStarted = !!campaign && !dayjs(campaign.started_at).isAfter(dayjs());

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!campaign) return;

    try {
      await mutateAsync({
        campaignId: campaign.id,
        input: {
          // Decides whether the budget is converted toman→rial on the way out.
          currency_type: campaign.currency_type,
          ended_at: dayjs(values.ended_at as string).toISOString(),
          usage_limit_amount: values.usage_limit_amount as string,
          status_type: values.isActive ? CampaignStatusType.ACTIVE : CampaignStatusType.INACTIVE,
          notification_type: values.sendNotification
            ? ((values.notification_type || null) as NotificationType | null)
            : null,
          ...(!isStarted &&
            values.condition_action_type && {
              condition_action_type: values.condition_action_type as CampaignActionType,
            }),
        },
      });

      toast.success(tMessages('campaign.updated'));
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
        {t('campaign.edit-title')}
      </DialogTitle>
      {isLoading || !campaign ? (
        <LoadingSection show />
      ) : (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              {/* -------- Frozen, for context only -------- */}
              <Grid size={12}>
                <TextField disabled fullWidth label={t('campaign.name')} value={campaign.name} />
              </Grid>
              {campaign.description && (
                <Grid size={12}>
                  <TextField
                    disabled
                    fullWidth
                    multiline
                    minRows={2}
                    maxRows={4}
                    label={t('campaign.description')}
                    value={campaign.description}
                  />
                </Grid>
              )}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('campaign.campaign-type')}
                  value={t(`campaign.types.${campaign.campaign_type}`)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('campaign.invite-target')}
                  // 0 is "pay out on every referral", not a target.
                  value={campaign.target_number ? transformValue(campaign.target_number) : '—'}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('gift.start-date')}
                  value={dayjs(campaign.started_at).format('YYYY/MM/DD HH:mm')}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('currency')}
                  value={
                    isTomanDisplayCurrency(campaign.currency_type)
                      ? t('toman')
                      : campaign.currency_type
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('campaign.referee-reward')}
                  value={transformValue(campaign.referee_reward_amount)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('campaign.referrer-reward')}
                  value={transformValue(campaign.referrer_reward_amount)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('campaign.referrer-cap')}
                  value={transformValue(campaign.max_reward_amount)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('gift.used-amount')}
                  value={transformValue(campaign.used_amount)}
                />
              </Grid>
              {isStarted && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    disabled
                    fullWidth
                    label={t('gift.action')}
                    value={
                      campaign.condition_action_type
                        ? t(`gift.actions.${campaign.condition_action_type}`)
                        : t('gift.no-action')
                    }
                  />
                </Grid>
              )}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('users')}
                  value={t(audienceLabelKey(campaign.audience_type))}
                />
              </Grid>

              {/* -------- Editable — exactly what PUT accepts -------- */}
              <Grid size={12}>
                <Field.DateTimePicker
                  name="ended_at"
                  label={t('gift.end-date')}
                  slotProps={{ textField: { fullWidth: true, required: true } }}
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
              {!isStarted && <CampaignActionRow />}
              <CampaignNotificationRow />
              <CampaignSwitchRow name="isActive" label={t('status')} />
            </Grid>
          </DialogContent>
          <DialogActions>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Button variant="outlined" onClick={onClose}>
                {t('cancel')}
              </Button>
              <Button variant="contained" type="submit" loading={isPending}>
                {t('campaign.save')}
              </Button>
            </Stack>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
