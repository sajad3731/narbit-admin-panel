import type { FC } from 'react';
import type { CurrenciesAutoCompleteProps } from './types';

import { useTranslate } from '@/locales';
import { Avatar, Chip } from '@mui/material';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';
import { Field } from '../hook-form';
import { ShowWithLogo } from '../show-with-logo';

export const CurrenciesAutoComplete: FC<CurrenciesAutoCompleteProps> = ({
  showOnlyQuote,
  valueKey,
  name,
  options,
  multiple,
  ...autoCompleteProps
}) => {
  const { data: currencies, isFetching } = useCurrencies();
  const { t } = useTranslate('common');

  const computedOptions =
    (options ?? (showOnlyQuote ? currencies?.quoteCurrencies : currencies?.baseCurrencies)) || [];

  return (
    <Field.Autocomplete
      loading={isFetching}
      name={name}
      label={t('all-markets')}
      options={computedOptions}
      valueKey={valueKey ?? 'code'}
      multiple={multiple}
      getOptionLabel={(option) => option.label ?? ''}
      renderValue={(value, getItemProps) => {
        // In multi mode `value` is the selected array, rendered as chips in the input.
        if (multiple) {
          return (value as any[]).map((option, index) => {
            // `key` is only present on the multi-select variant of getItemProps.
            const { key, ...itemProps } = getItemProps({ index }) as any;

            return (
              <Chip
                key={key}
                size="small"
                variant="soft"
                avatar={option.logo ? <Avatar src={option.logo} alt={option.label} /> : undefined}
                label={option.label ?? option.code ?? option}
                {...itemProps}
              />
            );
          });
        }

        return (
          <ShowWithLogo
            url={value.logo}
            name={value.label}
            typographyProps={{ sx: { fontSize: 12 } }}
          />
        );
      }}
      renderOption={(props, { logo, label }) => {
        const { key, ...restProps } = props as any;

        return (
          <li key={key} {...restProps}>
            <ShowWithLogo url={logo} name={label} typographyProps={{ sx: { fontSize: 12 } }} />
          </li>
        );
      }}
      isOptionEqualToValue={(option, value) => option.code === value?.code}
      disableCloseOnSelect={multiple}
      clearable
      {...autoCompleteProps}
    />
  );
};
