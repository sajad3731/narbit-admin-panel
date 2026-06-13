import type { FC } from 'react';

import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Grid, Stack, Button } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useCreateArticle } from 'src/domains/content/articles/hooks/useCreateArticle';

import { Form } from 'src/components/hook-form';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ArticleInformationForm } from '../components/article-information-form';
import { getDetailsSchema, detailsDefaultValues, type DetailsFormValues } from '../schema';

// ----------------------------------------------------------------------

const CreateCoinArticlePage: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();

  const methods = useForm<DetailsFormValues>({
    resolver: zodResolver(getDetailsSchema(t) as any),
    defaultValues: detailsDefaultValues,
  });

  const { mutateAsync, isPending } = useCreateArticle((data) => {
    toast.success(tMessages('content.created'));
    push(paths.content.articles.edit.replace(':id', data.coin_article_uuid));
  });

  const onSubmit = async (values: DetailsFormValues) => {
    try {
      await mutateAsync({
        title: values.title,
        bodyHtml: values.bodyHtml,
        coverFileId: values.coverFileId,
        readingTimeMinutes: values.readingTimeMinutes,
        displayOrder: values.displayOrder,
        isPublished: values.isPublished,
        currencyType: values.currencyType,
        coinCategoryId: values.coinCategoryId,
      });
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Box>
      <CustomBreadcrumbs
        links={[
          { name: t('content.articles'), href: paths.content.articles.root },
          { name: t('content.create-article') },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <ArticleInformationForm isEditMode />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                justifyContent: 'end',
              }}
            >
              <Button variant="outlined" onClick={() => push(paths.content.articles.root)}>
                {t('cancel')}
              </Button>
              <Button variant="contained" type="submit" loading={isPending}>
                {t('confirm')}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Form>
    </Box>
  );
};

export default CreateCoinArticlePage;
