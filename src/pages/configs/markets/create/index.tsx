import type { MappedCreateMarketConfigsInput } from '@/domains/configs/markets/mappers/create-market-configs.mapper';

import { type FieldErrors, useForm } from 'react-hook-form';
import { type FC, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';

import { Grid } from '@mui/material';

import { paths } from '@/routes/paths';
import { useRouter } from '@/routes/hooks';

import { cleanEmptyParams } from '@/utils/params';

import { useTranslate } from '@/locales';
import { useCreateProvision } from '@/domains/provisions/hooks/useCreateProvision';
import { useUpdateProvision } from '@/domains/provisions/hooks/useUpdateProvision';
import { useCreateMarketConfigs } from '@/domains/configs/markets/hooks/useCreateMarketConfigs';

import { Form } from '@/components/hook-form';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { toast } from '@/components/snackbar';

import { MarketConfigsTopBox } from '../components/top-box';
import { useMarketsQuery } from '../components/use-markets-query';
import { MarketProvidersForm } from '../components/market-providers-form';
import { MarketInformationForm } from '../components/market-information-form';
import { saveProvisions } from '../save-provisions';
import {
  getDetailsFormSchema,
  detailsConfigDefaultValues,
  type DetailsConfigFormValues,
} from '../schema';

const CreateMarket: FC = () => {
  // ===================== HOOKs ===================== //
  const { t } = useTranslate();
  const { t: m_t } = useTranslate('messages');
  const { push, replace } = useRouter();
  const { baseCurrency, quoteCurrency, strategy } = useMarketsQuery();
  const goMarketsPage = () => push(paths.configs.markets.root);
  const queryClient = useQueryClient();

  // ===================== API CALLs ===================== //
  const { mutateAsync: createMarket, isPending: createMarketLoading } = useCreateMarketConfigs();
  const { mutateAsync: createProvision, isPending: createProvisionLoading } = useCreateProvision();
  const { mutateAsync: updateProvision, isPending: updateProvisionLoading } = useUpdateProvision();

  const mutationLoading = createMarketLoading || createProvisionLoading || updateProvisionLoading;

  // ===================== FORM ===================== //
  const methods = useForm<DetailsConfigFormValues>({
    resolver: zodResolver(getDetailsFormSchema(t) as any),
    defaultValues: detailsConfigDefaultValues,
  });

  const onSubmit = async ({ provisions, ...rest }: DetailsConfigFormValues) => {
    try {
      await createMarket(cleanEmptyParams(rest) as MappedCreateMarketConfigsInput);
    } catch (error) {
      // The API error toast is shown globally by the axios interceptor. Nothing was
      // saved, so stay on the page with the admin's input intact.
      console.error(error);
      return;
    }

    try {
      await saveProvisions(provisions, { createProvision, updateProvision });
    } catch (error) {
      console.error(error);
    } finally {
      // The market exists now; staying would only let a resubmit hit "already exists".
      goMarketsPage();
    }
  };

  // Most of this form's fields are carried, not typed: an error on one of them has
  // no input to show it, so surface it rather than let submit do nothing.
  const onInvalid = (errors: FieldErrors<DetailsConfigFormValues>) => {
    console.error(errors);
    toast.error(m_t('configs.market.form-invalid'));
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

  // ===================== CHECK QUERY PARAMS ===================== //
  useEffect(() => {
    if (!baseCurrency || !quoteCurrency || !strategy) {
      // Replace, not push: Back must not return to a URL that bounces again.
      replace(paths.configs.markets.root);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseCurrency, quoteCurrency, strategy]);

  // ===================== SET QUERY PARAMS IN FORM ===================== //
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
          { name: t('configs'), href: paths.configs.root },
          {
            name: t('new-market'),
          },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit, onInvalid)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <MarketConfigsTopBox
              baseCurrency={baseCurrency}
              quoteCurrency={quoteCurrency}
              mode="CREATE"
              onCancel={goMarketsPage}
              isSubmitting={mutationLoading}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MarketInformationForm isEditMode={!mutationLoading} quoteCurrency={quoteCurrency} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <MarketProvidersForm mode={mutationLoading ? null : 'EDIT'} />
          </Grid>
        </Grid>
      </Form>
    </>
  );
};

export default CreateMarket;
