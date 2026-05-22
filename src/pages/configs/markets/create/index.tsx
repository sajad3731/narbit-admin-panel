import { useForm } from 'react-hook-form';
import { type FC, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { Grid } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useParams, useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useCreateProvision } from 'src/domains/provisions/hooks/useCreateProvision';
import { useMarketConfigs } from 'src/domains/configs/markets/hooks/useMarketConfigs';
import { useCreateMarketConfigs } from 'src/domains/configs/markets/hooks/useCreateMarketConfigs';

import { Form } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { MarketConfigsTopBox } from '../components/top-box';
import { useMarketsQuery } from '../components/use-markets-query';
import { MarketProvidersForm } from '../components/market-providers-form';
// import { MarketProvidersForm } from '../components/market-providers-form';
import { MarketInformationForm } from '../components/market-information-form';
import { getFormSchema, detailsConfigDefaultValues, type DetailsConfigFormValues } from '../schema';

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

  // ===================== FORM ===================== //
  const methods = useForm<DetailsConfigFormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues: detailsConfigDefaultValues,
  });

  const onSubmit = async (values: DetailsConfigFormValues) => {
    // await createMarket({});
    // await createProvision({});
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
              onSubmit={methods.handleSubmit(onSubmit)}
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
