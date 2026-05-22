import { type FC } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';

import { Paper, Stack, Divider, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useListOfProviders } from 'src/domains/providers/hooks/useListOfProviders';
import { useSearchProvisions } from 'src/domains/provisions/hooks/useSearchProvisions';

import { ProviderItem } from './provider-item';

export interface MarketProvidersFormProps {
  mode: 'EDIT';
}

export const MarketProvidersForm: FC<MarketProvidersFormProps> = ({ mode }) => {
  const { t } = useTranslate('common');

  const { control } = useFormContext();

  const { data: providers, isFetched: providersLoading } = useListOfProviders();
  const { data: provisions, isFetched: provisionsLoading } = useSearchProvisions(
    {
      page: 1,
      rowsPerPage: 100,
      isArchived: false,
      baseCurrency: 'ADA',
      quoteCurrency: 'ADA',
    },
    { query: { enabled: Boolean(providers) } }
  );

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'accounts',
  });

  return (
    <Paper sx={{ px: 3, py: 4 }}>
      <Typography variant="body1" fontWeight="bold">
        {t('providers')}
      </Typography>
      <Stack direction="column" divider={<Divider flexItem />} mt={3} gap={3}>
        {providers?.map(({ name, id }) => (
          <ProviderItem name={name} mode={mode} key={id} />
        ))}
      </Stack>
    </Paper>
  );
};
