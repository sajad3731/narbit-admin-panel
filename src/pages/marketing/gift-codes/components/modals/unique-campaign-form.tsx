import type { CurrencyType, NotificationType } from '@/api/generated/api';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { Button, DialogActions, DialogContent, Grid, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { useCreateUniqueGiftCodeCampaign } from '@/domains/marketing/hooks/useCreateUniqueGiftCodeCampaign';

import { Field, Form } from '@/components/hook-form';

import { CampaignStatusType } from '@/api/generated/api';

import { multiplyDecimalStrings } from '@/utils/number';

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

  const codeCountValue = useWatch({ control: methods.control, name: 'code_count' });
  const rewardAmountValue = useWatch({ control: methods.control, name: 'reward_amount' });

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(uniqueCampaignDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The cap is «تعداد کد» × «مبلغ هدیه». Done on strings: a reward amount can
  // carry up to 18 decimals, where `Number` would turn 1000 × 0.0001 into
  // 0.10000000000000002 and tiny amounts into scientific notation.
  useEffect(() => {
    const usageLimitAmount = multiplyDecimalStrings(codeCountValue, rewardAmountValue);

    // Empty or half-typed input leaves nothing to compute from.
    if (usageLimitAmount == null) {
      methods.setValue('usage_limit_amount', '');
      return;
    }

    methods.setValue('usage_limit_amount', usageLimitAmount, { shouldValidate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeCountValue, rewardAmountValue]);

  const onSubmit = methods.handleSubmit(async (values) => {
    try {
      const result = await mutateAsync({
        name: values.name,
        description: values.description || null,
        currency_type: values.currency_type as CurrencyType,
        reward_amount: values.reward_amount as string,
        code_count: Number(values.code_count),
        usage_limit_amount: values.usage_limit_amount as string,
        started_at: dayjs(values.started_at as string).toISOString(),
        ended_at: dayjs(values.ended_at as string).toISOString(),
        status_type: values.isActive ? CampaignStatusType.ACTIVE : CampaignStatusType.INACTIVE,
        condition_action_type: values.hasAction ? values.condition_action_type || null : null,
        notification_type: values.sendNotification
          ? ((values.notification_type || null) as NotificationType | null)
          : null,
        sponsor_user_uuid: values.sponsor_user_uuid || null,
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
            <Field.Text
              name="code_count"
              type="number"
              label={t('gift.codes-count-input')}
              required
            />
          </Grid>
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

          <GiftRewardFields />
          <GiftUsageLimitField disabled />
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
