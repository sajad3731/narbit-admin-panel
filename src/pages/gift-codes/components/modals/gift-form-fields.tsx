import type { FC } from 'react';
import type { LabelColor } from '@/components/label';

import { useWatch } from 'react-hook-form';

import { Grid, MenuItem, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';
import { Label } from '@/components/label';

import { GIFT_ACTION } from '@/constants/selects';

// ----------------------------------------------------------------------
// The building blocks both create forms (fixed / unique) and the edit form
// share. Each one reads its values off the surrounding <Form>, so they only
// need the field names they own.

interface GiftSwitchRowProps {
  name: string;
  label: string;
  disabled?: boolean;
  /** Rendered to the left of the switch — e.g. the action select. */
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

/** Currency the gift is paid in, plus how much of it each redemption releases. */
export const GiftAmountFields: FC<GiftFieldsProps> = ({ disabled }) => {
  const { t } = useTranslate('common');

  return (
    <>
      <Grid size={{ xs: 12, sm: 6 }}>
        <CurrenciesAutoComplete
          name="currencyType"
          label={t('currency')}
          valueKey="code"
          disabled={disabled}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Field.Text
          name="giftAmount"
          type="number"
          label={t('gift.gift-amount')}
          disabled={disabled}
        />
      </Grid>
    </>
  );
};

/** The window the code can be redeemed in. */
export const GiftDateFields: FC<GiftFieldsProps> = ({ disabled }) => {
  const { t } = useTranslate('common');

  return (
    <>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Field.DateTimePicker
          name="startAt"
          label={t('gift.start-date')}
          disabled={disabled}
          slotProps={{ textField: { fullWidth: true } }}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6 }}>
        <Field.DateTimePicker
          name="endAt"
          label={t('gift.end-date')}
          disabled={disabled}
          slotProps={{ textField: { fullWidth: true } }}
        />
      </Grid>
    </>
  );
};

/**
 * The gate a user has to clear before the gift is released. The select only
 * appears once the toggle is on — a code with no action pays out immediately.
 */
export const GiftActionRow: FC<GiftFieldsProps> = ({ disabled }) => {
  const { t } = useTranslate('common');
  const hasAction = !!useWatch({ name: 'hasAction' });

  return (
    <Grid size={12}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          p: 2,
          border: (theme) => `1px solid ${theme.vars.palette.divider}`,
          borderRadius: 1,
        }}
      >
        <Field.Switch
          name="hasAction"
          disabled={disabled}
          label={
            <Label color={hasAction ? 'success' : 'default'} variant="soft" disabled={disabled}>
              {t('gift.has-action')}
            </Label>
          }
          labelPlacement="start"
        />
        {hasAction && (
          <Field.Select
            name="action"
            label={t('gift.action')}
            disabled={disabled}
            sx={{ minWidth: 180 }}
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
 * The platform account the gifts are paid out of.
 *
 * TODO(api): options come from the gift-code endpoints, which don't exist in
 * the OpenAPI spec yet — the select renders empty until they land.
 */
export const GiftSourceAccountField: FC<GiftFieldsProps> = ({ disabled }) => {
  const { t } = useTranslate('common');

  return (
    <Grid size={12}>
      <Field.Select name="sourceAccount" label={t('gift.source-account')} disabled={disabled}>
        {[]}
      </Field.Select>
    </Grid>
  );
};

/** The spreadsheet formats a target-user list may be handed over in. */
const USERS_FILE_ACCEPT = {
  'text/csv': ['.csv'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
};

interface GiftUsersUploadProps {
  name: string;
  onDelete: () => void;
}

/**
 * Drop zone for the list of users a code is limited to. `Upload` draws its own
 * placeholder inside the box, so what the design puts there — the accepted
 * formats and what the list is for — goes in the helper text underneath.
 * Spans, not blocks: the helper text renders as a `<p>`.
 */
export const GiftUsersUpload: FC<GiftUsersUploadProps> = ({ name, onDelete }) => {
  const { t } = useTranslate('common');

  return (
    <Field.Upload
      name={name}
      accept={USERS_FILE_ACCEPT}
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
