import type { FC, ReactNode } from 'react';
import type {
  MappedSearchUsers,
  MappedSearchUsersInput,
} from '@/domains/user/mappers/search-users.mapper';

import { useDebounce } from 'minimal-shared/hooks';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';

import { Stack, TextField, Typography, Autocomplete } from '@mui/material';

import { useSearchDetector } from '@/hooks/use-search-detector';

import { normalizeDigits } from '@/utils/number';

import { useTranslate } from '@/locales';
import { userPickerSearchConfig } from '@/configs/search-configs';
import { useSearchUsers } from '@/domains/user/hooks/useSearchUsers';

// ----------------------------------------------------------------------

/**
 * Long enough that an admin typing a number does not fire a request per
 * keystroke, short enough that the list lands before they look for it.
 */
const SEARCH_DEBOUNCE_MS = 500;
const SEARCH_PAGE_SIZE = 10;
/** Same threshold the search detector waits for before it names a filter. */
const MIN_SEARCH_CHARS = 3;

export const getUserOptionLabel = (user: MappedSearchUsers | null): string => {
  if (!user) return '';
  return user.fullName ? `${user.fullName} (${user.phone})` : user.phone;
};

// ----------------------------------------------------------------------

export type RHFUserAutocompleteProps = {
  /** Holds the picked user's uuid — name it after the API key (`user_uuid`, …). */
  name: string;
  label?: string;
  placeholder?: string;
  helperText?: ReactNode;
  disabled?: boolean;
  /** For a form that needs more of the user than its uuid (its bank accounts, …). */
  onUserChange?: (user: MappedSearchUsers | null) => void;
};

/**
 * Picks one user out of the user search. The admin types a phone number (or a
 * piece of one), a Persian name or the uuid itself; the detector tells which
 * filter the text belongs to and the matches are offered from the third
 * character on. The form only ever holds the uuid.
 */
export const RHFUserAutocomplete: FC<RHFUserAutocompleteProps> = ({
  name,
  label,
  placeholder,
  helperText,
  disabled,
  onUserChange,
}) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext();
  const value: string = useWatch({ control, name }) ?? '';

  // The picked user is held whole so its label survives the next search, which
  // replaces the options it was picked from.
  const [selectedUser, setSelectedUser] = useState<MappedSearchUsers | null>(null);
  const [inputValue, setInputValue] = useState('');

  // ==================== SYNC WITH THE FORM ==================== //
  // A `reset()` empties the field behind the input's back.
  useEffect(() => {
    if (!value && selectedUser) {
      setSelectedUser(null);
      setInputValue('');
    }
  }, [value, selectedUser]);

  // A form seeded with a uuid (an edit form) shows that user, not a bare id.
  const needsHydration = Boolean(value) && selectedUser?.id !== value;
  const { data: seededUser } = useSearchUsers(
    needsHydration ? { page: 0, rowsPerPage: 1, userId: value } : undefined,
    { query: { enabled: needsHydration } }
  );

  useEffect(() => {
    const user = seededUser?.rows[0];
    if (needsHydration && user?.id === value) {
      setSelectedUser(user);
      setInputValue(getUserOptionLabel(user));
    }
  }, [seededUser, needsHydration, value]);

  // ==================== SEARCH ==================== //
  // Persian digits off a chat or a spreadsheet would fail every digit pattern.
  const debouncedInput = useDebounce(normalizeDigits(inputValue).trim(), SEARCH_DEBOUNCE_MS);
  const detected = useSearchDetector(debouncedInput, userPickerSearchConfig);
  const searchKey = detected?.mode === 'single' ? detected.key : detected?.keys[0];
  // Searching for the label of the user already picked would only find that user.
  const isSelectedLabel =
    Boolean(selectedUser) && debouncedInput === getUserOptionLabel(selectedUser);

  const searchParams: MappedSearchUsersInput | undefined =
    searchKey && detected && !isSelectedLabel
      ? { page: 0, rowsPerPage: SEARCH_PAGE_SIZE, [searchKey]: detected.value }
      : undefined;

  const { data: users, isFetching } = useSearchUsers(searchParams, {
    query: { enabled: Boolean(searchParams) && !disabled },
  });

  const options = useMemo(() => {
    const rows = users?.rows ?? [];
    return selectedUser && !rows.some(({ id }) => id === selectedUser.id)
      ? [selectedUser, ...rows]
      : rows;
  }, [users, selectedUser]);

  const noOptionsText =
    debouncedInput.length < MIN_SEARCH_CHARS
      ? t('user-autocomplete.min-chars')
      : t('user-autocomplete.no-user-found');

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Autocomplete
          options={options}
          value={selectedUser}
          inputValue={inputValue}
          disabled={disabled}
          loading={isFetching}
          // The backend already filtered; MUI must not filter again on the label.
          filterOptions={(x) => x}
          getOptionLabel={getUserOptionLabel}
          isOptionEqualToValue={(option, selected) => option.id === selected.id}
          noOptionsText={noOptionsText}
          onInputChange={(_, text) => setInputValue(text)}
          onChange={(_, user) => {
            setSelectedUser(user);
            field.onChange(user?.id ?? '');
            onUserChange?.(user);
          }}
          renderOption={({ key, ...props }, option) => (
            <li key={key} {...props}>
              <Stack direction="column">
                <Typography variant="body2">{option.fullName || '-'}</Typography>
                <Typography
                  variant="caption"
                  dir="ltr"
                  sx={{ color: 'text.secondary', textAlign: 'start' }}
                >
                  {option.phone}
                </Typography>
              </Stack>
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              inputRef={field.ref}
              onBlur={field.onBlur}
              label={label}
              placeholder={placeholder ?? t('user-autocomplete.placeholder')}
              error={Boolean(error)}
              helperText={error?.message ?? helperText}
            />
          )}
        />
      )}
    />
  );
};
