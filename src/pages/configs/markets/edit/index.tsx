import type { MappedUpdateMarketConfigsInput } from '@/domains/configs/markets/mappers/update-market-configs.mapper';
import type { MappedCreateProvisionInput } from '@/domains/provisions/mappers/create-provision.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { type FC, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Box, Grid } from '@mui/material';

import { useParams, useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { cleanEmptyParams } from '@/utils/params';

import { useMarketConfigs } from '@/domains/configs/markets/hooks/useMarketConfigs';
import { useUpdateMarketConfigs } from '@/domains/configs/markets/hooks/useUpdateMarketConfigs';
import { useCreateProvision } from '@/domains/provisions/hooks/useCreateProvision';
import { useUpdateProvision } from '@/domains/provisions/hooks/useUpdateProvision';
import { useTranslate } from '@/locales';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';
import { toast } from '@/components/snackbar';

import type { CurrencyType } from '@/api/generated/api';
import { MarketInformationForm } from '../components/market-information-form';
import { MarketProvidersForm } from '../components/market-providers-form';
import { MarketConfigsTopBox } from '../components/top-box';
import {
  detailsConfigDefaultValues,
  type DetailsConfigFormValues,
  getDetailsFormSchema,
} from '../schema';

const EditMarket: FC = () => {
  // ===================== STATES ===================== //
  const [editMode, setEditMode] = useState(false);

  // ===================== HOOKs ===================== //
  const { t } = useTranslate();
  const { t: m_t } = useTranslate('messages');
  const { id } = useParams();
  const { push } = useRouter();
  const queryClient = useQueryClient();

  // ===================== API CALLs ===================== //
  const { data: marketConfigs, isFetching } = useMarketConfigs(id);
  const { mutateAsync: updateMarket, isPending: updateMarketLoading } = useUpdateMarketConfigs();
  const { mutateAsync: createProvision, isPending: createProvisionLoading } = useCreateProvision();
  const { mutateAsync: updateProvision, isPending: updateProvisionLoading } = useUpdateProvision();

  const mutationLoading = updateMarketLoading || createProvisionLoading || updateProvisionLoading;

  // ===================== FORM ===================== //
  const methods = useForm<DetailsConfigFormValues>({
    resolver: zodResolver(getDetailsFormSchema(t) as any),
    defaultValues: detailsConfigDefaultValues,
  });

  const onSubmit = async ({ provisions, ...rest }: DetailsConfigFormValues) => {
    // Guard against saving an inconsistent state (e.g. a market loaded as ACTIVE with
    // zero active provisions before this rule existed): an ACTIVE market must keep at
    // least one active provision.
    if (rest.status === 'ACTIVE' && !provisions.some((item) => item.status === 'ACTIVE')) {
      toast.error(m_t('configs.market.activation-requires-active-provision'));
      return;
    }

    try {
      await updateMarket(
        cleanEmptyParams({
          id,
          ...rest,
          // The always-present code, not the nullable meta: without a currency the
          // order values would be taken for IRR and converted toman → rial.
          quoteCurrency: marketConfigs?.quoteCurrency,
        }) as MappedUpdateMarketConfigsInput
      );

      const noneEmptyList = provisions.filter(
        (item) =>
          (item.status === 'ACTIVE' || item.provisionId) &&
          item.baseCurrency &&
          item.quoteCurrency &&
          typeof item.priority === 'number' &&
          item.strategy &&
          item.coefficient
      );

      for (const item of noneEmptyList) {
        const sharedObject: MappedCreateProvisionInput = {
          priceProviderId: item.providerId,
          baseCurrency: item.baseCurrency!,
          quoteCurrency: item.quoteCurrency!,
          priority: item.priority!,
          strategy: item.strategy!,
          status: item.status ?? 'INACTIVE',
          coefficient: item.coefficient,
        };

        if (item.provisionId) {
          await updateProvision({
            id: item.provisionId,
            ...sharedObject,
          });
        } else {
          await createProvision(sharedObject);
        }
      }
    } catch (error) {
      // The API error toast is shown globally by the axios interceptor.
      console.error(error);
    } finally {
      push(paths.configs.markets.root);
    }
  };

  // =========================== INVALIDATE QUERIES =========================== //
  useEffect(
    () => () => {
      queryClient.invalidateQueries({ queryKey: ['provisions'] });
      queryClient.invalidateQueries({ queryKey: ['markets'] });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // ===================== SET OLD DATA IN FORM ===================== //
  useEffect(() => {
    if (!marketConfigs) return;
    methods.reset(marketConfigs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketConfigs]);

  return (
    <Box>
      <LoadingSection show={isFetching} />
      <CustomBreadcrumbs
        links={[
          { name: t('configs'), href: paths.configs.root },
          {
            name: `${marketConfigs?.baseCurrencyData?.persian_name} / ${marketConfigs?.quoteCurrencyData?.persian_name}`,
          },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <MarketConfigsTopBox
              logoUrl={marketConfigs?.baseCurrencyData?.logo_url}
              baseCurrency={marketConfigs?.baseCurrencyData?.persian_name}
              quoteCurrency={marketConfigs?.quoteCurrencyData?.persian_name}
              mode={editMode ? 'EDIT' : null}
              onCancel={() => {
                setEditMode(false);
                methods.reset(marketConfigs);
              }}
              isSubmitting={mutationLoading}
              onEdit={() => {
                setEditMode(true);
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MarketInformationForm
              isEditMode={!mutationLoading && editMode}
              quoteCurrency={marketConfigs?.quoteCurrency as CurrencyType}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MarketProvidersForm mode={editMode && !mutationLoading ? 'EDIT' : null} />
          </Grid>
        </Grid>
      </Form>
    </Box>
  );
};

export default EditMarket;
