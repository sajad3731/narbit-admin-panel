import type { FC } from 'react';

import { toast } from 'sonner';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Grid, Stack, Button } from '@mui/material';

import { paths } from '@/routes/paths';
import { useParams, useRouter } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { useArticle } from '@/domains/content/articles/hooks/useArticle';
import { useUpdateArticle } from '@/domains/content/articles/hooks/useUpdateArticle';

import { Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { ArticleInformationForm } from '@/pages/content/articles/components/article-information-form';
import {
  getDetailsSchema,
  detailsDefaultValues,
  type DetailsFormValues,
} from '@/pages/content/articles/schema';

// ----------------------------------------------------------------------

const EditCoinArticlePage: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();
  const { id } = useParams();

  const { data: article, isFetching } = useArticle(id);

  const methods = useForm<DetailsFormValues>({
    resolver: zodResolver(getDetailsSchema(t) as any),
    defaultValues: detailsDefaultValues,
  });

  const { mutateAsync, isPending } = useUpdateArticle(() => {
    toast.success(tMessages('content.updated'));
  });

  useEffect(() => {
    if (article) {
      let scope: 'global' | 'coin' | 'category' = 'global';
      if (article.currencyType) scope = 'coin';
      else if (article.coinCategoryId) scope = 'category';

      methods.reset({
        title: article.title,
        bodyHtml: article.bodyHtml,
        coverFileId: article.coverFileId,
        readingTimeMinutes: article.readingTimeMinutes,
        displayOrder: article.displayOrder,
        isPublished: article.isPublished,
        scope,
        currencyType: article.currencyType,
        coinCategoryId: article.coinCategoryId,
      });
    }
  }, [article, methods]);

  const onSubmit = async (values: DetailsFormValues) => {
    if (!id) return;
    try {
      await mutateAsync({
        id,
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
      <LoadingSection show={isFetching} />
      <CustomBreadcrumbs
        links={[
          { name: t('content.articles'), href: paths.content.articles.root },
          { name: article?.title ?? t('content.edit-article') },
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

export default EditCoinArticlePage;
