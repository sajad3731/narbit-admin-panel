import type { GiftCodeStatusType, NotificationType } from '@/api/generated/api';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useEffect } from 'react';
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

import { Dialog } from '@/components/dialog';

import { useTranslate } from '@/locales';

import { useGiftCodeCampaign } from '@/domains/marketing/hooks/useGiftCodeCampaign';
import { useUpdateStaticGiftCodeCampaign } from '@/domains/marketing/hooks/useUpdateStaticGiftCodeCampaign';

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
 * PATCH accepts six fields and no more: the window, the budget, the campaign
 * status, the announcement, and — for a static campaign — the status of the
 * code itself. Everything that defines the gift is frozen once codes are in
 * users' hands, so it is rendered disabled from the detail response for
 * context rather than registered as a form field.
 */
export const EditGiftCodeModal: FC<EditGiftCodeModalProps> = ({ open, onClose, campaignId }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const { data: campaign, isFetching } = useGiftCodeCampaign(
    open ? (campaignId ?? undefined) : undefined
  );
  const { mutateAsync, isPending } = useUpdateStaticGiftCodeCampaign();

  const isStatic = campaign?.giftCodeType === GiftCodeType.STATIC;

  const methods = useForm<CampaignEditFormValues>({
    resolver: zodResolver(getCampaignEditSchema(t) as any),
    defaultValues: campaignEditDefaults,
  });

  // Hydrate from the detail response — it comes back in display units, the
  // same units the budget field is typed in.
  useEffect(() => {
    if (!open || !campaign) return;
    methods.reset({
      // `Date`, not the ISO string: that is what the pickers hand back, and the
      // only shape both the jalali and dayjs adapters read the same way.
      startAt: new Date(campaign.startAt),
      endAt: new Date(campaign.endAt),
      usageLimitAmount: campaign.usageLimitAmount,
      sendNotification: !!campaign.notificationType,
      notificationType: campaign.notificationType ?? '',
      isActive: campaign.status === CampaignStatusType.ACTIVE,
      giftCodeStatus: campaign.giftCodeStatus ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, campaign]);

  const onSubmit = methods.handleSubmit(async (values) => {
    if (!campaign) return;

    try {
      await mutateAsync({
        campaignId: campaign.id,
        input: {
          // Decides whether the budget is converted toman→rial on the way out.
          currencyType: campaign.currencyType,
          startAt: dayjs(values.startAt as string).toISOString(),
          endAt: dayjs(values.endAt as string).toISOString(),
          usageLimitAmount: values.usageLimitAmount as string,
          status: values.isActive ? CampaignStatusType.ACTIVE : CampaignStatusType.INACTIVE,
          notificationType: values.sendNotification
            ? ((values.notificationType || null) as NotificationType | null)
            : null,
          // A batch has no single code to switch off.
          giftCodeStatus: isStatic
            ? ((values.giftCodeStatus || null) as GiftCodeStatusType | null)
            : null,
        },
      });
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
      {isFetching || !campaign ? (
        <LoadingSection show />
      ) : (
        <Form methods={methods} onSubmit={onSubmit}>
          <DialogContent>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              {/* -------- Frozen, for context only -------- */}
              <Grid size={12}>
                <TextField disabled fullWidth label={t('gift.name')} value={campaign.name} />
              </Grid>
              {isStatic ? (
                <>
                  <Grid size={{ xs: 12, sm: campaign.equivalentCode ? 6 : 12 }}>
                    <TextField
                      disabled
                      fullWidth
                      label={t('gift.code')}
                      value={campaign.code ?? ''}
                    />
                  </Grid>
                  {campaign.equivalentCode && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        disabled
                        fullWidth
                        label={t('gift.equivalent-code')}
                        value={campaign.equivalentCode}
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
                    value={campaign.codeCount}
                  />
                </Grid>
              )}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField disabled fullWidth label={t('currency')} value={campaign.currencyType} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('gift.gift-amount')}
                  value={campaign.rewardAmount}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('gift.used-amount')}
                  value={campaign.usedAmount}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('gift.action')}
                  value={
                    campaign.conditionActionType
                      ? t(`gift.actions.${campaign.conditionActionType}`)
                      : t('gift.no-action')
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  disabled
                  fullWidth
                  label={t('users')}
                  value={t(audienceLabelKey(campaign.audienceType))}
                />
              </Grid>

              {/* -------- Editable — exactly what PATCH accepts -------- */}
              <GiftDateFields />
              <Grid size={12}>
                <Field.Text name="usageLimitAmount" type="number" label={t('gift.cap')} />
              </Grid>
              <GiftNotificationRow />
              {isStatic && (
                <Grid size={12}>
                  <Field.Select name="giftCodeStatus" label={t('gift.code-status')} clearable>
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
              <Button variant="contained" type="submit" loading={isPending}>
                {t('submit')}
              </Button>
            </Stack>
          </DialogActions>
        </Form>
      )}
    </Dialog>
  );
};
