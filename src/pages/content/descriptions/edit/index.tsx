import type { FC } from 'react';

import { toast } from 'sonner';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Grid, Paper, Stack, Button } from '@mui/material';

import { paths } from '@/routes/paths';
import { useParams, useRouter } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { useDescription } from '@/domains/content/descriptions/hooks/useDescription';
import { useUpdateDescription } from '@/domains/content/descriptions/hooks/useUpdateDescription';

import { Form, Field } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import {
  getEditSchema,
  editDefaultValues,
  type EditFormValues,
} from '@/pages/content/descriptions/schema';

// ----------------------------------------------------------------------

const EditCoinDescriptionPage: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();
  const { id } = useParams();

  const { data: description, isFetching } = useDescription(id);

  const methods = useForm<EditFormValues>({
    resolver: zodResolver(getEditSchema(t) as any),
    defaultValues: editDefaultValues,
  });

  const { mutateAsync, isPending } = useUpdateDescription(() => {
    toast.success(tMessages('content.updated'));
  });

  useEffect(() => {
    if (description) {
      methods.reset({
        shortIntro: description.shortIntro ?? '',
        longDescriptionHtml: description.longDescriptionHtml,
        isPublished: description.isPublished,
      });
    }
  }, [description, methods]);

  const onSubmit = async (values: EditFormValues) => {
    if (!id) return;
    try {
      await mutateAsync({ id, ...values });
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Box>
      <LoadingSection show={isFetching} />
      <CustomBreadcrumbs
        links={[
          { name: t('content.descriptions'), href: paths.content.descriptions.root },
          { name: description?.currencyType ?? t('content.edit-description') },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <Paper sx={{ p: 3 }}>
          <Grid container columnSpacing={2} rowSpacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="shortIntro"
                label={t('content.description.short-intro')}
                multiline
                rows={2}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Switch name="isPublished" label={t('content.is-published')} />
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

export default EditCoinDescriptionPage;
