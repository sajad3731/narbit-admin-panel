import type { FC } from 'react';

import { toast } from 'sonner';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Grid, Stack, Button } from '@mui/material';

import { paths } from '@/routes/paths';
import { useParams, useRouter } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { useCategory } from '@/domains/content/categories/hooks/useCategory';
import { useUpdateCategory } from '@/domains/content/categories/hooks/useUpdateCategory';

import { Form } from '@/components/hook-form';
import { LoadingSection } from '@/components/loading-section';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { MembershipsSection } from '@/pages/content/categories/components/memberships-section';
import { CategoryInformationForm } from '@/pages/content/categories/components/category-information-form';
import {
  getDetailsSchema,
  detailsDefaultValues,
  type DetailsFormValues,
} from '@/pages/content/categories/schema';

// ----------------------------------------------------------------------

const EditCoinCategoryPage: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();
  const { id } = useParams();

  const { data: category, isFetching } = useCategory(id);

  const methods = useForm<DetailsFormValues>({
    resolver: zodResolver(getDetailsSchema(t) as any),
    defaultValues: detailsDefaultValues,
  });

  const { mutateAsync, isPending } = useUpdateCategory(() => {
    toast.success(tMessages('content.updated'));
  });

  useEffect(() => {
    if (category) {
      methods.reset({
        slug: category.slug,
        nameFa: category.nameFa,
        nameEn: category.nameEn ?? '',
        shortDescription: category.shortDescription ?? '',
        longDescriptionHtml: category.longDescriptionHtml ?? '',
        coverFileId: category.coverFileId,
        iconFileId: category.iconFileId,
        displayOrder: category.displayOrder,
        isPublished: category.isPublished,
        isFeatured: category.isFeatured,
        seoTitle: category.seoTitle ?? '',
        seoDescription: category.seoDescription ?? '',
      });
    }
  }, [category, methods]);

  const onSubmit = async (values: DetailsFormValues) => {
    if (!id) return;
    try {
      await mutateAsync({
        id,
        ...values,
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
          { name: t('content.categories'), href: paths.content.categories.root },
          { name: category?.nameFa ?? t('content.edit-category') },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <CategoryInformationForm isEditMode slugDisabled={Boolean(category?.isPublished)} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{
                justifyContent: 'end',
              }}
            >
              <Button variant="outlined" onClick={() => push(paths.content.categories.root)}>
                {t('cancel')}
              </Button>
              <Button variant="contained" type="submit" loading={isPending}>
                {t('confirm')}
              </Button>
            </Stack>
          </Grid>
          {id && (
            <Grid size={{ xs: 12 }}>
              <MembershipsSection categoryId={id} />
            </Grid>
          )}
        </Grid>
      </Form>
    </Box>
  );
};

export default EditCoinCategoryPage;
