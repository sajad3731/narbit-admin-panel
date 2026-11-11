import type { GiftCardDiscountCodeBrandOutputDTOV1 } from '@/api/generated/api';
import type { FC, ReactNode } from 'react';

import { useMemo } from 'react';

import { Box, Stack, Typography } from '@mui/material';

import { Field } from '@/components/hook-form';
import { FlagIcon } from '@/components/flag-icon';

import {
  useActiveBrandOptions,
  useCatalogueCountries,
} from '@/domains/gift-cards/hooks/useDiscountCodes';
import { useTranslate } from '@/locales';

import { countryName } from '../utils';

// ----------------------------------------------------------------------

interface PickerProps {
  name: string;
  label: string;
  helperText?: ReactNode;
  /** Holds the request back until the picker is on screen (a collapsed filter panel). */
  enabled?: boolean;
}

interface CountryOption {
  code: string;
  name: string;
}

interface CountryPickerProps extends PickerProps {
  /** Codes already on the record: kept selectable even if the catalogue dropped them. */
  selected?: readonly string[];
}

/** The countries the catalogue sells in, by flag and Persian name; the form keeps the codes. */
export const CountryPicker: FC<CountryPickerProps> = ({
  name,
  label,
  helperText,
  enabled = true,
  selected,
}) => {
  const { t, currentLang } = useTranslate('common');
  const { data, isLoading } = useCatalogueCountries(enabled);

  const options = useMemo<CountryOption[]>(() => {
    const codes = [...new Set([...(data ?? []), ...(selected ?? [])])];
    return codes
      .map((code) => ({ code, name: countryName(code, currentLang.value) }))
      .sort((a, b) => a.name.localeCompare(b.name, currentLang.value));
  }, [data, selected, currentLang.value]);

  return (
    <Field.Autocomplete
      name={name}
      label={label}
      helperText={helperText}
      multiple
      disableCloseOnSelect
      valueKey="code"
      options={options}
      loading={isLoading}
      noOptionsText={t('gift-card.discount.no-options')}
      isOptionEqualToValue={(option: CountryOption, value: CountryOption) =>
        option.code === value.code
      }
      getOptionLabel={(option: CountryOption | string) =>
        typeof option === 'string' ? option : option.name
      }
      renderOption={(props, option: CountryOption) => (
        <Box component="li" {...props} key={option.code}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
            <FlagIcon code={option.code} />
            <Typography variant="body2" noWrap>
              {option.name}
            </Typography>
            <Typography variant="caption" dir="ltr" sx={{ color: 'text.secondary' }}>
              {option.code}
            </Typography>
          </Stack>
        </Box>
      )}
    />
  );
};

// ----------------------------------------------------------------------

interface BrandOption {
  id: string;
  name: string;
  name_fa: string;
  archived: boolean;
}

interface BrandPickerProps extends PickerProps {
  /** Brands already on the record; an archived one is no longer in the live list. */
  selected?: readonly GiftCardDiscountCodeBrandOutputDTOV1[];
}

/** Live, switched-on platforms. An archived one already on the code stays visible, flagged. */
export const BrandPicker: FC<BrandPickerProps> = ({
  name,
  label,
  helperText,
  enabled = true,
  selected,
}) => {
  const { t } = useTranslate('common');
  const { data, isLoading } = useActiveBrandOptions(enabled);

  const options = useMemo<BrandOption[]>(() => {
    const live = (data ?? []).map((brand) => ({
      id: brand.gift_card_brand_uuid,
      name: brand.name,
      name_fa: brand.name_fa,
      archived: false,
    }));
    const liveIds = new Set(live.map((brand) => brand.id));
    const kept = (selected ?? [])
      .filter((brand) => !liveIds.has(brand.gift_card_brand_uuid))
      .map((brand) => ({
        id: brand.gift_card_brand_uuid,
        name: brand.name,
        name_fa: brand.name_fa,
        archived: brand.is_archived,
      }));
    return [...live, ...kept];
  }, [data, selected]);

  return (
    <Field.Autocomplete
      name={name}
      label={label}
      helperText={helperText}
      multiple
      disableCloseOnSelect
      valueKey="id"
      options={options}
      loading={isLoading}
      noOptionsText={t('gift-card.discount.no-options')}
      isOptionEqualToValue={(option: BrandOption, value: BrandOption) => option.id === value.id}
      getOptionDisabled={(option: BrandOption) => option.archived}
      getOptionLabel={(option: BrandOption | string) => {
        if (typeof option === 'string') return option;
        return option.archived
          ? t('gift-card.discount.archived-brand', { name: option.name_fa })
          : option.name_fa;
      }}
      renderOption={(props, option: BrandOption) => (
        <Box component="li" {...props} key={option.id}>
          <Stack sx={{ minWidth: 0 }}>
            <Typography variant="body2" noWrap>
              {option.name_fa}
            </Typography>
            <Typography variant="caption" translate="no" sx={{ color: 'text.secondary' }}>
              {option.name}
            </Typography>
          </Stack>
        </Box>
      )}
    />
  );
};
