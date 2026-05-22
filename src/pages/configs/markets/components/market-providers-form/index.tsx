import { type FC } from 'react';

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

  return (
    <Paper sx={{ px: 3, py: 4 }}>
      <Typography variant="body1" fontWeight="bold">
        {t('providers')}
      </Typography>
      <Stack direction="column" divider={<Divider flexItem />} mt={3} gap={3}>
        <ProviderItem name="1" mode={mode} />
        <ProviderItem name="12" mode={mode} />
        <ProviderItem name="123" mode={mode} />
      </Stack>
    </Paper>
  );
};
