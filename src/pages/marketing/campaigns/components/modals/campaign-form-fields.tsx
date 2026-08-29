import type { LabelColor } from '@/components/label';
import type { FC } from 'react';

import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Grid, MenuItem, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { Label } from '@/components/label';

import { GIFT_ACTION } from '@/constants/selects';

import { CAMPAIGN_NOTIFICATION_TYPE } from '../../constants';

// ----------------------------------------------------------------------
// The rows the create and edit dialogs share. Each reads its values off the
// surrounding <Form>, so it only needs the field names it owns.

interface CampaignSwitchRowProps {
  name: string;
  label: string;
  disabled?: boolean;
}

/**
 * A switch on an outlined row, with a chip echoing its state — what gives the
 * toggle rows the same height and framing as the inputs above them.
 */
export const CampaignSwitchRow: FC<CampaignSwitchRowProps> = ({ name, label, disabled }) => {
  const { t } = useTranslate('common');
  const checked = !!useWatch({ name });

  return (
    <Grid size={12}>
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
        <Typography variant="body2" sx={{ color: disabled ? 'text.disabled' : 'text.primary' }}>
          {label}
        </Typography>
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
    </Grid>
  );
};

interface CampaignActionRowProps {
  disabled?: boolean;
}

/**
 * The gate a referee has to clear before the reward is released. A referral
 * campaign may not pay out without one — the endpoint rejects a null action —
 * so the toggle is locked on and only the action itself is a choice.
 */
export const CampaignActionRow: FC<CampaignActionRowProps> = ({ disabled }) => {
  const { t } = useTranslate('common');
  const { setValue } = useFormContext();
  const hasAction = !!useWatch({ name: 'hasAction' });

  useEffect(() => {
    if (!hasAction) setValue('hasAction', true, { shouldValidate: true });
  }, [hasAction, setValue]);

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
          disabled
          label={
            <Label color={hasAction ? 'success' : 'default'} variant="soft" disabled={disabled}>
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

interface CampaignNotificationRowProps {
  disabled?: boolean;
}

/**
 * Whether the campaign announces itself, and as what. The API models this as a
 * single nullable `notification_type`; the design draws a toggle, so the toggle
 * is what decides between `null` and the chosen event.
 */
export const CampaignNotificationRow: FC<CampaignNotificationRowProps> = ({ disabled }) => {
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
            <Label
              color={sendNotification ? 'success' : 'default'}
              variant="soft"
              disabled={disabled}
            >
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
            {CAMPAIGN_NOTIFICATION_TYPE.map(({ label, value }) => (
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

/** The spreadsheet formats a target-user list may be handed over in. */
const AUDIENCE_FILE_ACCEPT = {
  'text/csv': ['.csv'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
};

interface CampaignAudienceUploadProps {
  name: string;
  onDelete: () => void;
}

/**
 * Drop zone for the CSV of target users. `Upload` draws its own placeholder
 * inside the box, so what the design puts there goes in the helper text
 * underneath. Spans, not blocks: the helper text renders as a `<p>`.
 */
export const CampaignAudienceUpload: FC<CampaignAudienceUploadProps> = ({ name, onDelete }) => {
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
