import type { MappedCreateProvisionInput } from 'src/domains/provisions/mappers/create-provision.mapper';
import type { MappedCreateMarketConfigsInput } from 'src/domains/configs/markets/mappers/create-market-configs.mapper';

import { useForm } from 'react-hook-form';
import { type FC, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { Grid } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useParams, useRouter } from 'src/routes/hooks';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useCreateProvision } from 'src/domains/provisions/hooks/useCreateProvision';
import { useUpdateProvision } from 'src/domains/provisions/hooks/useUpdateProvision';
import { useMarketConfigs } from 'src/domains/configs/markets/hooks/useMarketConfigs';
import { useCreateMarketConfigs } from 'src/domains/configs/markets/hooks/useCreateMarketConfigs';

import { Form } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { MarketConfigsTopBox } from '../components/top-box';
import { useMarketsQuery } from '../components/use-markets-query';
import { MarketProvidersForm } from '../components/market-providers-form';
import { MarketInformationForm } from '../components/market-information-form';
import {
  getDetailsFormSchema,
  detailsConfigDefaultValues,
  type DetailsConfigFormValues,
} from '../schema';

const marketConfigsPage = paths.configs.root;

const CreateMarket: FC = () => {
  // ===================== HOOKs ===================== //
  const { t } = useTranslate();
  const { id } = useParams();
  const { push } = useRouter();
  const { baseCurrency, quoteCurrency, strategy } = useMarketsQuery();

  // ===================== STATES ===================== //
  const goMarketsPage = () => push(marketConfigsPage);

  // ===================== API CALLs ===================== //
  const { data: marketConfigs, isFetching } = useMarketConfigs(id);
  const { mutateAsync: createMarket, isPending: createMarketLoading } = useCreateMarketConfigs();
  const { mutateAsync: createProvision, isPending: createProvisionLoading } = useCreateProvision();
  const { mutateAsync: updateProvision, isPending: updateProvisionLoading } = useUpdateProvision();

  // ===================== FORM ===================== //
  const methods = useForm<DetailsConfigFormValues>({
    resolver: zodResolver(getDetailsFormSchema(t) as any),
    defaultValues: detailsConfigDefaultValues,
  });

  const onSubmit = async ({ provisions, ...rest }: DetailsConfigFormValues) => {
    await createMarket(cleanEmptyParams(rest) as MappedCreateMarketConfigsInput);

    const noneEmptyList = provisions.filter(
      (item) =>
        (item.isActive || item.provisionId) &&
        item.baseCurrency &&
        item.quoteCurrency &&
        typeof item.priority === 'number' &&
        item.strategy &&
        item.coefficient
    );

    console.log('submit isActive:', rest.isActive, typeof rest.isActive);

    await Promise.all(
      noneEmptyList.map((item) => {
        const sharedObject: MappedCreateProvisionInput = {
          priceProviderId: item.providerId,
          baseCurrency: item.baseCurrency!,
          quoteCurrency: item.quoteCurrency!,
          priority: item.priority!,
          strategy: item.strategy!,
          isActive: item.isActive ?? true,
          coefficient: item.coefficient,
        };

        return item.provisionId
          ? updateProvision({
              id: item.provisionId,
              ...sharedObject,
            })
          : createProvision(sharedObject);
      })
    );
  };

  // ===================== CHECK QUERY PARAMS ===================== //
  useEffect(() => {
    if (!baseCurrency || !quoteCurrency || !strategy) {
      goMarketsPage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseCurrency, quoteCurrency, strategy]);

  // ===================== SET QUERY PARAMS ===================== //
  useEffect(() => {
    if (!baseCurrency || !quoteCurrency || !strategy) return;

    methods.setValue('baseCurrency', baseCurrency);
    methods.setValue('quoteCurrency', quoteCurrency);
    methods.setValue('strategy', strategy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseCurrency, quoteCurrency, strategy]);

  // ===================== RENDER ===================== //
  if (!baseCurrency || !quoteCurrency || !strategy) {
    return null;
  }

  return (
    <>
      <CustomBreadcrumbs
        links={[
          { name: t('banner-pages'), href: paths.configs.root },
          {
            name: id
              ? `${marketConfigs?.baseCurrency}/${marketConfigs?.quoteCurrency}`
              : t('new-market'),
          },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <MarketConfigsTopBox
              baseCurrency={baseCurrency}
              quoteCurrency={quoteCurrency}
              mode="CREATE"
              onCancel={goMarketsPage}
              isSubmitting={createMarketLoading || createProvisionLoading || updateProvisionLoading}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MarketInformationForm isEditMode />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MarketProvidersForm mode="EDIT" />
          </Grid>
        </Grid>
      </Form>
    </>
  );
};

export default CreateMarket;
