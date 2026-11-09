import type { FC, ReactNode } from 'react';

import { Box, Stack, TextField, Typography, Autocomplete } from '@mui/material';

import { useTranslate } from '@/locales';
import { KNOWN_ANCHOR_KEYS } from '@/domains/announcements/utils/anchor-keys';

// ----------------------------------------------------------------------

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** A key picked from the list (not typed), e.g. to apply it right away. */
  onSelect?: (value: string) => void;
  onBlur?: () => void;
  label: string;
  error?: boolean;
  helperText?: ReactNode;
  size?: 'small' | 'medium';
};

/** Anchor key: pick one the user panel ships, or type any other. */
export const AnchorKeyInput: FC<Props> = ({
  value,
  onChange,
  onSelect,
  onBlur,
  label,
  error,
  helperText,
  size,
}) => {
  const { t } = useTranslate('common');

  return (
    <Autocomplete
      freeSolo
      fullWidth
      size={size}
      options={KNOWN_ANCHOR_KEYS as readonly string[]}
      value={value || null}
      inputValue={value}
      onInputChange={(_, next) => onChange(next.trim())}
      onChange={(_, next, reason) => {
        const key = typeof next === 'string' ? next.trim() : '';
        onChange(key);
        if (reason === 'selectOption' && key) onSelect?.(key);
      }}
      onBlur={onBlur}
      // Show the whole list while the field holds a known key, not just that key.
      filterOptions={(options, { inputValue }) =>
        !inputValue || options.includes(inputValue)
          ? options
          : options.filter((option) => option.includes(inputValue.toLowerCase()))
      }
      renderOption={({ key, ...props }, option) => (
        <Box component="li" key={key} {...props}>
          <Stack sx={{ minWidth: 0 }}>
            <Typography variant="body2" dir="ltr" sx={{ fontFamily: 'monospace' }}>
              {option}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {t(`announcement.anchor-key.${option}`, { defaultValue: '' })}
            </Typography>
          </Stack>
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          dir="ltr"
          label={label}
          placeholder="page-top"
          error={error}
          helperText={helperText}
          slotProps={{
            ...params.slotProps,
            htmlInput: {
              ...params.slotProps.htmlInput,
              autoComplete: 'off',
              spellCheck: false,
            },
          }}
        />
      )}
    />
  );
};
