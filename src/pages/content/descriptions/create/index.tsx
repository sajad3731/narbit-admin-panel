import type { FC } from 'react';

import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Grid, Paper, Stack, Button, MenuItem } from '@mui/material';

import { paths } from '@/routes/paths';
import { useRouter } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { CurrencyType } from '@/api/generated/api';
import { useCreateDescription } from '@/domains/content/descriptions/hooks/useCreateDescription';

import { Form, Field } from '@/components/hook-form';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import {
  getDetailsSchema,
  detailsDefaultValues,
  type DetailsFormValues,
} from '@/pages/content/descriptions/schema';

// ----------------------------------------------------------------------

const CreateCoinDescriptionPage: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();

  const methods = useForm<DetailsFormValues>({
    resolver: zodResolver(getDetailsSchema(t) as any),
    defaultValues: detailsDefaultValues,
  });

  const { mutateAsync, isPending } = useCreateDescription((data) => {
    toast.success(tMessages('content.created'));
    push(paths.content.descriptions.edit.replace(':id', data.coin_description_uuid));
  });

  const onSubmit = async (values: DetailsFormValues) => {
    try {
      await mutateAsync({
        currencyType: values.currencyType,
        shortIntro: values.shortIntro,
        longDescriptionHtml: values.longDescriptionHtml,
        isPublished: values.isPublished,
      });
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Box>
      <CustomBreadcrumbs
        links={[
          { name: t('content.descriptions'), href: paths.content.descriptions.root },
          { name: t('content.create-description') },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <Paper sx={{ p: 3 }}>
          <Grid
            container
            columnSpacing={2}
            rowSpacing={3}
            sx={{
              alignItems: 'center',
            }}
          >
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Select name="currencyType" label={t('content.description.currency-type')}>
                <MenuItem value="" />
                {Object.values(CurrencyType).map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Switch name="isPublished" label={t('content.is-published')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Field.Text
                name="shortIntro"
                label={t('content.description.short-intro')}
                multiline
                rows={2}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Field.Editor name="longDescriptionHtml" />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  justifyContent: 'end',
                }}
              >
                <Button variant="outlined" onClick={() => push(paths.content.descriptions.root)}>
                  {t('cancel')}
                </Button>
                <Button variant="contained" type="submit" loading={isPending}>
                  {t('confirm')}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Paper>
      </Form>
    </Box>
  );
};

export default CreateCoinDescriptionPage;
