import type { CurrencyType, NotificationType } from '@/api/generated/api';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Button, DialogActions, DialogContent, Grid, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { useCreateUniqueGiftCodeCampaign } from '@/domains/marketing/hooks/useCreateUniqueGiftCodeCampaign';

import { Field, Form } from '@/components/hook-form';

import { CampaignStatusType } from '@/api/generated/api';

import {
  getUniqueCampaignSchema,
  uniqueCampaignDefaults,
  type UniqueCampaignFormValues,
} from '../../schema';
import {
  GiftActionRow,
  GiftDateFields,
  GiftNotificationRow,
  GiftRewardFields,
  GiftSponsorField,
  GiftSwitchRow,
  GiftUsageLimitField,
} from './gift-form-fields';

interface UniqueCampaignFormProps {
  open: boolean;
  onClose: () => void;
}

/**
 * A batch of single-use codes. There is no code to type and no audience — each
 * code is claimed by exactly one user. The budget is still asked for: the code
 * count alone doesn't cap spend, and the endpoint warns when the two disagree.
 */
export const UniqueCampaignForm: FC<UniqueCampaignFormProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { mutateAsync, isPending } = useCreateUniqueGiftCodeCampaign();

  const methods = useForm<UniqueCampaignFormValues>({
    resolver: zodResolver(getUniqueCampaignSchema(t) as any),
    defaultValues: uniqueCampaignDefaults,
  });

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(uniqueCampaignDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      const result = await mutateAsync({
        currencyType: values.currencyType as CurrencyType,
        rewardAmount: values.rewardAmount as string,
        codeCount: Number(values.codeCount),
        usageLimitAmount: values.usageLimitAmount as string,
        startAt: dayjs(values.startAt as string).toISOString(),
        endAt: dayjs(values.endAt as string).toISOString(),
        status: values.isActive ? CampaignStatusType.ACTIVE : CampaignStatusType.INACTIVE,
        conditionActionType: values.hasAction ? values.conditionActionType || null : null,
        notificationType: values.sendNotification
          ? ((values.notificationType || null) as NotificationType | null)
          : null,
        sponsorUserId: values.sponsorUserId || null,
      });

      toast.success(tMessages('gift.created'));
      // The batch is created either way — this only says it could outspend its budget.
      if (result.warning === 'CODE_COUNT_EXCEEDS_USAGE_BUDGET') {
        toast.warning(tMessages('gift.code-count-exceeds-budget'));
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
            <Field.Text name="codeCount" type="number" label={t('gift.codes-count-input')} />
          </Grid>

          <GiftRewardFields />
          <GiftUsageLimitField />
          <GiftDateFields />
          <GiftActionRow />
          <GiftSponsorField />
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
