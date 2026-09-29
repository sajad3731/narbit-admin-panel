import type { LabelColor } from '@/components/label';
import type { FC } from 'react';

import { useCallback, useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Grid, MenuItem, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { isCompleteIranMobile } from '@/utils/number';

import { useResolveUserByPhone } from '@/domains/user/hooks/useResolveUserByPhone';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';
import { Label } from '@/components/label';

import { GIFT_ACTION, GIFT_NOTIFICATION_TYPE } from '@/constants/selects';

// ----------------------------------------------------------------------
// The building blocks the create and edit forms share. Each one reads its
// values off the surrounding <Form>, so it only needs the field names it owns.

interface GiftSwitchRowProps {
  name: string;
  label: string;
  disabled?: boolean;
  /** Rendered next to the label — e.g. the select the switch reveals. */
  children?: React.ReactNode;
}

/**
 * A switch on an outlined row, with a chip echoing its state. Wrapping it this
 * way (rather than a bare `Field.Switch`) is what gives the toggle rows the
 * same height and framing as the inputs above them.
 */
export const GiftSwitchRow: FC<GiftSwitchRowProps> = ({ name, label, disabled, children }) => {
  const { t } = useTranslate('common');
  const checked = !!useWatch({ name });

  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        px: 2,
        py: 1.5,
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
      }}
    >
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flex: 1 }}>
        <Typography variant="body2" sx={{ color: disabled ? 'text.disabled' : 'text.primary' }}>
          {label}
        </Typography>
        {children}
      </Stack>
      <Field.Switch
        name={name}
        disabled={disabled}
        label={
          <Label
            color={(checked ? 'success' : 'default') as LabelColor}
            variant="soft"
            disabled={disabled}
          >
            {t(checked ? 'active' : 'not-active')}
          </Label>
        }
        labelPlacement="start"
      />
    </Stack>
  );
};

// ----------------------------------------------------------------------

interface GiftFieldsProps {
  disabled?: boolean;
}

/**
 * Currency and reward. Amounts are typed in display units — the domain mappers
 * convert toman to rial on the way out, and only for IRR.
 */
export const GiftRewardFields: FC<GiftFieldsProps> = ({ disabled }) => {
  const { t } = useTranslate('common');

  return (
    <>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CurrenciesAutoComplete
          name="currency_type"
          label={t('currency')}
          valueKey="code"
          disabled={disabled}
          slotProps={{
            textField: {
              required: true,
            },
          }}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Field.Text
          name="reward_amount"
          type="number"
          label={t('gift.gift-amount')}
          disabled={disabled}
          required
        />
      </Grid>
    </>
  );
};

/** Total the campaign may pay out, in the campaign currency. */
export const GiftUsageLimitField: FC<GiftFieldsProps> = ({ disabled }) => {
  const { t } = useTranslate('common');

  return (
    <Grid size={12}>
      <Field.Text
        name="usage_limit_amount"
        type="number"
        label={t('gift.cap')}
        disabled={disabled}
        required
      />
    </Grid>
  );
};

interface GiftDateFieldsProps {
  startDisable?: boolean;
  endDisable?: boolean;
}

/** The window the code can be redeemed in. */
export const GiftDateFields: FC<GiftDateFieldsProps> = ({ startDisable, endDisable }) => {
  const { t } = useTranslate('common');

  return (
    <>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Field.DateTimePicker
          name="started_at"
          label={t('gift.start-date')}
          disabled={startDisable}
          slotProps={{ textField: { fullWidth: true, required: true } }}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Field.DateTimePicker
          name="ended_at"
          label={t('gift.end-date')}
          disabled={endDisable}
          slotProps={{ textField: { fullWidth: true, required: true } }}
        />
      </Grid>
    </>
  );
};

/**
 * The gate a user has to clear before the gift is released. Only a SOCIAL
 * campaign may pay out with no gate at all, so the toggle is locked on for
 * every other variant — the endpoint rejects a null action there.
 */
export const GiftActionRow: FC<GiftFieldsProps & { lockedOn?: boolean }> = ({
  disabled,
  lockedOn,
}) => {
  const { t } = useTranslate('common');
  const { setValue } = useFormContext();
  const hasAction = !!useWatch({ name: 'hasAction' });

  useEffect(() => {
    if (lockedOn && !hasAction) setValue('hasAction', true, { shouldValidate: true });
  }, [lockedOn, hasAction, setValue]);

  return (
    <Grid size={12}>
      <Stack
        direction="row"
        spacing={{ xs: 0, md: 1 }}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
        }}
      >
        <Field.Switch
          name="hasAction"
          disabled={disabled || lockedOn}
          label={
            <Label
              color={hasAction ? 'success' : 'default'}
              variant="soft"
              disabled={disabled || lockedOn}
            >
              {t('gift.has-action')}
            </Label>
          }
          labelPlacement="start"
        />
        {hasAction && (
          <Field.Select
            name="condition_action_type"
            label={t('gift.action')}
            disabled={disabled}
            fullWidth
          >
            {GIFT_ACTION.map(({ label, value }) => (
              <MenuItem key={value} value={value}>
                {t(label)}
              </MenuItem>
            ))}
          </Field.Select>
        )}
      </Stack>
    </Grid>
  );
};

/**
 * Whether the campaign announces itself, and as what. The API models this as a
 * single nullable `notification_type`; the design splits it into a toggle plus
 * a type, so the toggle is what decides between `null` and the chosen type.
 */
export const GiftNotificationRow: FC<GiftFieldsProps> = ({ disabled }) => {
  const { t } = useTranslate('common');
  const sendNotification = !!useWatch({ name: 'sendNotification' });

  return (
    <Grid size={12}>
      <Stack
        direction="row"
        spacing={{ xs: 0, md: 1 }}
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
        }}
      >
        <Field.Switch
          name="sendNotification"
          disabled={disabled}
          label={
            <Label color={sendNotification ? 'success' : 'default'} variant="soft">
              {t('gift.send-notification')}
            </Label>
          }
          labelPlacement="start"
        />
        {sendNotification && (
          <Field.Select
            name="notification_type"
            label={t('gift.notification-type')}
            disabled={disabled}
            fullWidth
          >
            {GIFT_NOTIFICATION_TYPE.map(({ label, value }) => (
              <MenuItem key={value} value={value}>
                {t(label)}
              </MenuItem>
            ))}
          </Field.Select>
        )}
      </Stack>
    </Grid>
  );
};

/**
 * The account the gifts are paid out of — `sponsor_user_uuid`, a user rather
 * than a ledger account. The admin types a phone number and the field resolves
 * it to the account holder; the resolved uuid is kept in a companion field,
 * since that is what actually gets sent.
 */
export const GiftSponsorField: FC<GiftFieldsProps> = ({ disabled }) => {
  const { t } = useTranslate('common');
  const { setValue } = useFormContext();
  const resolveUser = useResolveUserByPhone();

  const phone = useWatch({ name: 'sponsorPhone' });
  const sponsorUserId = useWatch({ name: 'sponsor_user_uuid' });

  // The lookup only fires on a complete number, so editing a resolved phone
  // back into a partial one would otherwise leave the old uuid behind. Shares
  // the field's own completeness test rather than restating it — the two have
  // to agree, or a resolved sponsor outlives the number that resolved it.
  useEffect(() => {
    if (sponsorUserId && !isCompleteIranMobile(phone)) {
      setValue('sponsor_user_uuid', '', { shouldValidate: true });
    }
  }, [phone, sponsorUserId, setValue]);

  const onValidateUser = useCallback(
    async (phoneNumber: string) => {
      const user = await resolveUser(phoneNumber);
      setValue('sponsor_user_uuid', user?.id ?? '', { shouldValidate: true });
      return user?.fullName ?? null;
    },
    [resolveUser, setValue]
  );

  return (
    <Grid size={12}>
      <Field.PhoneUser
        name="sponsorPhone"
        label={t('gift.sponsor')}
        disabled={disabled}
        onValidateUser={onValidateUser}
        notFoundText={t('gift.sponsor-not-found')}
      />
    </Grid>
  );
};

/** The spreadsheet formats a target-user list may be handed over in. */
const AUDIENCE_FILE_ACCEPT = {
  'text/csv': ['.csv'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
};

interface GiftAudienceUploadProps {
  name: string;
  onDelete: () => void;
}

/**
 * Drop zone for the CSV of target users (`user_uuid` and/or `phone_number`
 * columns). `Upload` draws its own placeholder inside the box, so what the
 * design puts there goes in the helper text underneath. Spans, not blocks: the
 * helper text renders as a `<p>`.
 */
export const GiftAudienceUpload: FC<GiftAudienceUploadProps> = ({ name, onDelete }) => {
  const { t } = useTranslate('common');

  return (
    <Field.Upload
      name={name}
      accept={AUDIENCE_FILE_ACCEPT}
      onDelete={onDelete}
      helperText={
        <Stack component="span" sx={{ gap: 0.25 }}>
          <span>{t('gift.upload-users')}</span>
          <span>{t('gift.upload-users-hint')}</span>
        </Stack>
      }
    />
  );
};
