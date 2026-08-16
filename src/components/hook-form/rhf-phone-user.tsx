import type { TextFieldProps } from '@mui/material/TextField';
import type { FC } from 'react';

import { CircleCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';

import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';

import { useTranslate } from '@/locales';

import { normalizeDigits } from '@/utils/number';

// ----------------------------------------------------------------------

/** The panel takes the number the way an admin reads it off the user: `09…`. */
const IR_MOBILE = /^09\d{9}$/;

/** Module-level so the default keeps a stable identity across renders. */
const isCompleteIranMobile = (value: string) => IR_MOBILE.test(value);

/**
 * Persian/Arabic digits to English, and whitespace out — an admin copying a
 * number off a chat or a spreadsheet routinely brings `۰۹۱۲ ۳۴۵ ۶۷۸۹` with it,
 * and the spaces alone would fail the schema. Mirrors what the phone utils do to
 * the same string on its way to the API.
 */
const normalizePhoneInput = (value: unknown): string =>
  normalizeDigits(typeof value === 'string' ? value : '').replace(/\s+/g, '');

/**
 * Long enough that an admin typing the last digits does not fire a request per
 * keystroke, short enough that the name lands before they reach the next field.
 */
const DEFAULT_DEBOUNCE_MS = 500;

// ----------------------------------------------------------------------

type LookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; fullName: string }
  | { status: 'not-found' }
  /** The request itself failed — the account may well exist, we just don't know. */
  | { status: 'failed' };

const IDLE: LookupState = { status: 'idle' };

// ----------------------------------------------------------------------

interface UsePhoneUserLookupArgs {
  value: unknown;
  enabled: boolean;
  debounceMs: number;
  onValidateUser: (phoneNumber: string) => Promise<string | null>;
  shouldLookup: (phoneNumber: string) => boolean;
}

/**
 * Debounces the field value and resolves it to a user.
 *
 * `onValidateUser` and `shouldLookup` are effect dependencies, so both must be
 * referentially stable — an inline arrow re-runs the lookup on every render.
 */
function usePhoneUserLookup({
  value,
  enabled,
  debounceMs,
  onValidateUser,
  shouldLookup,
}: UsePhoneUserLookupArgs): LookupState {
  const [state, setState] = useState<LookupState>(IDLE);

  // Identifies the newest value the effect has seen. Only a response carrying
  // the current id is allowed to write state.
  const requestIdRef = useRef(0);

  useEffect(() => {
    // `reset()` can seed the field straight from the API, bypassing onChange, so
    // normalize here too rather than trusting the stored value.
    const phoneNumber = normalizePhoneInput(value);

    // Claim an id up front so *any* value change invalidates a request that is
    // still in flight — clearing the debounce timer alone would leave an
    // already-sent lookup free to paint a stale name over the newer number.
    const requestId = (requestIdRef.current += 1);

    // Drops a previous verdict the moment the number changes. Re-setting the
    // shared constant is a no-op render-wise, so the common digit-by-digit path
    // does not flicker.
    setState(IDLE);

    if (!enabled || !shouldLookup(phoneNumber)) return undefined;

    const timer = setTimeout(() => {
      setState({ status: 'loading' });

      onValidateUser(phoneNumber)
        .then((fullName) => {
          if (requestId !== requestIdRef.current) return;
          setState(fullName ? { status: 'found', fullName } : { status: 'not-found' });
        })
        .catch((error) => {
          if (requestId !== requestIdRef.current) return;
          // Reporting "no such user" on a failed request would be a lie, and the
          // admin would go hunting for an account that exists. Stay neutral.
          console.error('Phone lookup failed:', error);
          setState({ status: 'failed' });
        });
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [value, enabled, debounceMs, onValidateUser, shouldLookup]);

  return state;
}

// ----------------------------------------------------------------------

export type RHFPhoneUserProps = Omit<TextFieldProps, 'error' | 'value' | 'onChange'> & {
  name: string;
  /**
   * Resolves a phone number to the account holder's name, or `null` when no
   * account matches. Must be referentially stable (`useCallback`) — see
   * `useLookupUserByPhone` for the ready-made one.
   */
  onValidateUser: (phoneNumber: string) => Promise<string | null>;
  /** Idle time before a lookup fires. */
  debounceMs?: number;
  /**
   * Gate that decides when a value is worth a request. Defaults to a complete
   * Iranian mobile number. Must be referentially stable.
   */
  shouldLookup?: (phoneNumber: string) => boolean;
  /** Overrides the "no such user" message. */
  notFoundText?: string;
};

/**
 * Phone input that resolves the number to a user while the admin types.
 *
 * Found → green check inside the field and the account holder's name below it.
 * Not found → the field turns red with a "no such user" note. The result is
 * advisory only: it never writes an error into the form, so a not-found number
 * does not block submit.
 */
export const RHFPhoneUser: FC<RHFPhoneUserProps> = ({
  name,
  onValidateUser,
  helperText,
  slotProps,
  sx,
  disabled,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  shouldLookup = isCompleteIranMobile,
  notFoundText,
  ...other
}) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext();

  const value = useWatch({ control, name });

  const lookup = usePhoneUserLookup({
    value,
    // A disabled field cannot be corrected, so decorating it is only noise.
    enabled: !disabled,
    debounceMs,
    onValidateUser,
    shouldLookup,
  });

  const isFound = lookup.status === 'found';
  const isNotFound = lookup.status === 'not-found';

  const endAdornment = (() => {
    if (lookup.status === 'loading') {
      return (
        <InputAdornment position="end">
          <CircularProgress size={18} color="inherit" />
        </InputAdornment>
      );
    }

    if (isFound) {
      // The icon draws in `currentColor`, so tinting the adornment is enough.
      return (
        <InputAdornment position="end" sx={{ color: 'success.main' }}>
          <CircleCheck size={20} aria-hidden />
        </InputAdornment>
      );
    }

    return undefined;
  })();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        // A schema error outranks the lookup: a malformed number is the more
        // actionable complaint, and the lookup never even ran on it.
        let lookupMessage: string | undefined;

        if (lookup.status === 'found') {
          lookupMessage = lookup.fullName;
        } else if (isNotFound) {
          lookupMessage = notFoundText ?? t('kyb.phone-not-found');
        }

        return (
          <TextField
            {...field}
            fullWidth
            disabled={disabled}
            onChange={(event) => field.onChange(normalizePhoneInput(event.target.value))}
            error={!!error || isNotFound}
            helperText={error?.message ?? lookupMessage ?? helperText}
            sx={sx}
            slotProps={{
              ...slotProps,
              htmlInput: {
                dir: 'ltr',
                inputMode: 'tel',
                autoComplete: 'new-password', // Disable autocomplete and autofill
                ...slotProps?.htmlInput,
              },
              input: {
                ...slotProps?.input,
                endAdornment,
              },
              formHelperText: {
                ...slotProps?.formHelperText,
                ...(isFound && !error && { sx: { color: 'success.main' } }),
              },
            }}
            {...other}
          />
        );
      }}
    />
  );
};
