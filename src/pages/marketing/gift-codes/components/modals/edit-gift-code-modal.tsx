import type { GiftCodeStatusType, NotificationType } from '@/api/generated/api';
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
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';

import { isTomanDisplayCurrency, transformValue } from '@/utils/number';

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { useGiftCodeCampaign } from '@/domains/marketing/hooks/useGiftCodeCampaign';
import { useUpdateStaticGiftCodeCampaign } from '@/domains/marketing/hooks/useUpdateStaticGiftCodeCampaign';
import { useUpdateUniqueGiftCodeCampaign } from '@/domains/marketing/hooks/useUpdateUniqueGiftCodeCampaign';

import { Field, Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';

import { CampaignStatusType, GiftCodeType } from '@/api/generated/api';
import { GIFT_CODE_STATUS } from '@/constants/selects';
import { audienceLabelKey } from '@/types/gift-code.types';

import {
  campaignEditDefaults,
  getCampaignEditSchema,
  type CampaignEditFormValues,
} from '../../schema';
import { GiftDateFields, GiftNotificationRow, GiftSwitchRow } from './gift-form-fields';

interface EditGiftCodeModalProps {
  open: boolean;
  onClose: () => void;
  campaignId: string | null;
}

/**
 * One modal over two endpoints. A static campaign PATCHes six fields — the
 * window, the budget, the campaign status, the announcement, and the status of
 * the code itself; a unique campaign PATCHes two, its window end and its
 * status, because a batch already in users' hands has neither a single code to
 * switch off nor a budget left to move. Everything else that defines the gift
 * is frozen and rendered disabled from the detail response for context rather
 * than registered as a form field.
 */
export const EditGiftCodeModal: FC<EditGiftCodeModalProps> = ({ open, onClose, campaignId }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const { data: campaign, isLoading } = useGiftCodeCampaign(
    open ? (campaignId ?? undefined) : undefined
  );
  const { mutateAsync: updateStaticCampaign, isPending: updateStaticCampaignLoading } =
    useUpdateStaticGiftCodeCampaign();
  const { mutateAsync: updateUniqueCampaign, isPending: updateUniqueCampaignLoading } =
    useUpdateUniqueGiftCodeCampaign();

  const submitLoading = updateStaticCampaignLoading || updateUniqueCampaignLoading;

  const isStatic = campaign?.gift_code_type === GiftCodeType.STATIC;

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
      started_at: new Date(campaign.started_at),
      ended_at: new Date(campaign.ended_at),
      usage_limit_amount: campaign.usage_limit_amount,
      sendNotification: !!campaign.notification_type,
      notification_type: campaign.notification_type ?? '',
      isActive: campaign.status_type === CampaignStatusType.ACTIVE,
      gift_code_status_type: campaign.gift_code_status_type ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, campaign]);

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!campaign) return;

    const status_type = values.isActive ? CampaignStatusType.ACTIVE : CampaignStatusType.INACTIVE;
    const ended_at = dayjs(values.ended_at as string).toISOString();

    try {
      if (isStatic) {
        await updateStaticCampaign({
          campaignId: campaign.id,
          input: {
            // Decides whether the budget is converted toman→rial on the way out.
            currency_type: campaign.currency_type,
            started_at: dayjs(values.started_at as string).toISOString(),
            ended_at,
            usage_limit_amount: values.usage_limit_amount as string,
            status_type,
            notification_type: values.sendNotification
              ? ((values.notification_type || null) as NotificationType | null)
              : null,
            gift_code_status_type: (values.gift_code_status_type ||
              null) as GiftCodeStatusType | null,
          },
        });
      } else {
        // The batch endpoint takes these two and nothing else — the fields the
        // form still shows for a unique campaign are disabled, not submitted.
        await updateUniqueCampaign({
          campaignId: campaign.id,
          input: { ended_at, status_type },
        });
      }
      toast.success(tMessages('gift.updated'));
      onClose();
    } catch {
      // global toast handled by the axios interceptor
    }
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: '100%',
          },
        },
      }}
      maxWidth="sm"
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('gift.edit-title')}
      </DialogTitle>
      {isLoading || !campaign ? (
        <LoadingSection show />
      ) : (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              {/* -------- Frozen, for context only -------- */}
              <Grid size={12}>
                <TextField disabled fullWidth label={t('gift.name')} value={campaign.name} />
              </Grid>
              {campaign.description && (
                <Grid size={12}>
                  <TextField
                    disabled
                    fullWidth
                    multiline
                    minRows={2}
                    maxRows={4}
                    label={t('gift.description')}
                    value={campaign.description}
                  />
                </Grid>
              )}
              {isStatic ? (
                <>
                  <Grid size={{ xs: 12, sm: campaign.equivalent_code ? 6 : 12 }}>
                    <TextField
                      disabled
                      fullWidth
                      label={t('gift.code')}
                      value={campaign.code ?? ''}
                    />
                  </Grid>
                  {campaign.equivalent_code && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        disabled
                        fullWidth
                        label={t('gift.equivalent-code')}
                        value={campaign.equivalent_code}
                      />
                    </Grid>
                  )}
                </>
              ) : (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    disabled
                    fullWidth
                    label={t('gift.codes-count-input')}
                    value={transformValue(campaign.code_count)}
                  />
                </Grid>
              )}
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
                  label={t('gift.gift-amount')}
                  value={transformValue(campaign.reward_amount)}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('users')}
                  value={t(audienceLabelKey(campaign.audience_type))}
                />
              </Grid>

              {/* -------- Editable — exactly what PATCH accepts -------- */}
              <GiftDateFields startDisable={!isStatic} />
              <Grid size={12}>
                <Field.Text
                  name="usage_limit_amount"
                  type="number"
                  label={t('gift.cap')}
                  disabled={!isStatic}
                  required
                />
              </Grid>
              <GiftNotificationRow disabled={!isStatic} />
              {isStatic && (
                <Grid size={12}>
                  <Field.Select
                    name="gift_code_status_type"
                    label={t('gift.code-status')}
                    clearable
                  >
                    <MenuItem value="" sx={{ display: 'none' }} />
                    {GIFT_CODE_STATUS.map(({ label, value }) => (
                      <MenuItem key={value} value={value}>
                        {t(label)}
                      </MenuItem>
                    ))}
                  </Field.Select>
                </Grid>
              )}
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
              <Button variant="contained" type="submit" loading={submitLoading}>
                {t('submit')}
              </Button>
            </Stack>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
