import type { FC } from 'react';
import type { CurrenciesAutoCompleteProps } from './types';

import { useTranslate } from 'src/locales';

import { Field } from '../hook-form';
import { useCurrencies } from 'src/domains/currencies/hooks/useCurrencies';
import { ShowWithLogo } from '../show-with-logo';

export const CurrenciesAutoComplete: FC<CurrenciesAutoCompleteProps> = ({
  showOnlyQuote,
  valueKey,
  name,
  options,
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
      getOptionLabel={(option) => option.label ?? ''}
      renderValue={(value, getItemProps, ownerState) => (
        <ShowWithLogo
          url={value.logo}
          name={value.label}
          typographyProps={{
            fontSize: 12,
          }}
        />
      )}
      renderOption={(props, { logo, label }) => {
        const { key, ...restProps } = props as any;

        return (
          <li key={key} {...restProps}>
            <ShowWithLogo
              url={logo}
              name={label}
              typographyProps={{
                fontSize: 12,
              }}
            />
          </li>
        );
      }}
      isOptionEqualToValue={(option, value) => option.code === value?.code}
      clearable
      {...autoCompleteProps}
    />
  );
};
