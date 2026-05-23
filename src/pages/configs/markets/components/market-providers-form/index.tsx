import type { DetailsConfigFormValues } from '../../schema';

import { type FC, useEffect, useCallback } from 'react';
import { useWatch, useFieldArray, useFormContext } from 'react-hook-form';

import { Paper, Stack, Divider, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useListOfProviders } from 'src/domains/providers/hooks/useListOfProviders';
import { useSearchProvisions } from 'src/domains/provisions/hooks/useSearchProvisions';

import { LoadingSection } from 'src/components/loading-section';

import { ProviderItem } from './provider-item';

// ------------------------------------------------------------- //

export interface MarketProvidersFormProps {
  mode?: 'EDIT' | null;
  isLoading?: boolean;
}

export const MarketProvidersForm: FC<MarketProvidersFormProps> = ({ mode, isLoading }) => {
  const { t } = useTranslate('common');

  const { control } = useFormContext<DetailsConfigFormValues>();

  const baseCurrencyValue = useWatch({ control, name: 'baseCurrency' });
  const quoteCurrencyValue = useWatch({ control, name: 'quoteCurrency' });
  const strategyValue = useWatch({ control, name: 'strategy' });

  const { data: providers, isFetching: providersLoading } = useListOfProviders();
  const { data: provisions, isFetching: provisionsLoading } = useSearchProvisions(
    {
      page: 0,
      rowsPerPage: 100,
      isArchived: false,
      baseCurrency: baseCurrencyValue,
      quoteCurrency: quoteCurrencyValue,
    },
    { query: { enabled: Boolean(providers && baseCurrencyValue && quoteCurrencyValue) } }
  );

  const { fields, replace } = useFieldArray({
    control,
    name: 'provisions',
  });

  const watchedProvisions = useWatch({
    control,
    name: 'provisions',
  });

  const finalMergedListCreator = useCallback(() => {
    if (!providers?.length || !provisions) return;
    const normalized: DetailsConfigFormValues['provisions'] = providers.map((provider, index) => {
      const matchedProvision = provisions?.rows?.find((provision) => {
        if (provision.priceProviderId === provider.id) {
          return true;
        } else {
          return false;
        }
      });

      return {
        name: provider.name,
        providerId: provider.id,
        provisionId: matchedProvision?.id || '',
        baseCurrency: matchedProvision?.baseCurrency ?? baseCurrencyValue,
        quoteCurrency: matchedProvision?.quoteCurrency ?? quoteCurrencyValue,
        priority: matchedProvision?.priority ?? index + 1,
        strategy: matchedProvision?.strategy ?? strategyValue,
        isActive: matchedProvision?.isActive ?? false,
        coefficient: matchedProvision?.coefficient || '1',
      };
    });
    replace(normalized);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseCurrencyValue, providers, provisions?.rows, quoteCurrencyValue]);

  useEffect(() => {
    if (!providers || providers.length === 0 || watchedProvisions?.length === providers.length)
      return;
    finalMergedListCreator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers, provisions?.rows, watchedProvisions?.length]);

  return (
    <Paper sx={{ px: 3, py: 4, position: 'relative' }}>
      <LoadingSection show={providersLoading || provisionsLoading} />
      <Typography variant="body1" fontWeight="bold">
        {t('providers')}
      </Typography>
      <Stack direction="column" divider={<Divider flexItem />} mt={3} gap={3}>
        {fields?.map((item, index) => (
          <ProviderItem mode={mode} key={`provider items ${item.id}`} index={index} />
        ))}
      </Stack>
    </Paper>
  );
};
