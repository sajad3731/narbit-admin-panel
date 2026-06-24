import type { FC } from 'react';

import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Grid, Stack, Button } from '@mui/material';

import { paths } from '@/routes/paths';
import { useRouter } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { useCreateCategory } from '@/domains/content/categories/hooks/useCreateCategory';

import { Form } from '@/components/hook-form';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { CategoryInformationForm } from '@/pages/content/categories/components/category-information-form';
import {
  getDetailsSchema,
  detailsDefaultValues,
  type DetailsFormValues,
} from '@/pages/content/categories/schema';

// ----------------------------------------------------------------------

const CreateCoinCategoryPage: FC = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();

  const methods = useForm<DetailsFormValues>({
    resolver: zodResolver(getDetailsSchema(t) as any),
    defaultValues: detailsDefaultValues,
  });

  const { mutateAsync, isPending } = useCreateCategory((data) => {
    toast.success(tMessages('content.created'));
    push(paths.content.categories.edit.replace(':id', data.coin_category_uuid));
  });

  const onSubmit = async (values: DetailsFormValues) => {
    try {
      await mutateAsync({
        slug: values.slug,
        nameFa: values.nameFa,
        nameEn: values.nameEn,
        shortDescription: values.shortDescription,
        longDescriptionHtml: values.longDescriptionHtml,
        coverFileId: values.coverFileId,
        iconFileId: values.iconFileId,
        displayOrder: values.displayOrder,
        isPublished: values.isPublished,
        isFeatured: values.isFeatured,
        seoTitle: values.seoTitle,
        seoDescription: values.seoDescription,
      });
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Box>
      <CustomBreadcrumbs
        links={[
          { name: t('content.categories'), href: paths.content.categories.root },
          { name: t('content.create-category') },
        ]}
        sx={{ my: 3 }}
      />
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <CategoryInformationForm isEditMode />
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
        </Grid>
      </Form>
    </Box>
  );
};

export default CreateCoinCategoryPage;
