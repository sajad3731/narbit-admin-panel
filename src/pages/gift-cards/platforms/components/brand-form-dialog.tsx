import type { GiftCardBrandOutputDTOV1, GiftCardCategoryType } from '@/api/generated/api';
import type { FC } from 'react';
import type { BrandFormValues } from '../schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Typography,
} from '@mui/material';

import { Dialog } from '@/components/dialog';
import { Field, Form } from '@/components/hook-form';

import { CATEGORIES } from '@/domains/gift-cards/constants';
import { useSaveBrand, useUploadBrandLogo } from '@/domains/gift-cards/hooks/useCatalogue';
import { useTranslate } from '@/locales';

import { brandDefaults, getBrandSchema } from '../schema';

// ----------------------------------------------------------------------

interface BrandFormDialogProps {
  open: boolean;
  /** Null to create. */
  brand: GiftCardBrandOutputDTOV1 | null;
  onClose: () => void;
}

export const BrandFormDialog: FC<BrandFormDialogProps> = ({ open, brand, onClose }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const schema = useMemo(() => getBrandSchema(t), [t]);
  const methods = useForm<BrandFormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: brandDefaults,
  });

  useEffect(() => {
    if (!open) return;
    methods.reset(
      brand
        ? {
            name: brand.name,
            name_fa: brand.name_fa,
            slug: brand.slug,
            description_fa: brand.description_fa ?? '',
            category_type: brand.category_type,
            logo: brand.logo_url,
            redemption_instructions_fa: brand.redemption_instructions_fa,
            display_position: brand.display_position,
            is_bestseller: brand.is_bestseller,
          }
        : brandDefaults
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, brand]);

  const save = useSaveBrand();
  const upload = useUploadBrandLogo();

  const onSubmit = methods.handleSubmit(async ({ logo, slug, ...values }) => {
    try {
      const logoFileUuid =
        logo instanceof File
          ? (await upload.mutateAsync(logo)).logo_file_uuid
          : brand?.logo_file_uuid;

      // The API requires a logo; an edit keeps the current one unless replaced.
      if (!logoFileUuid) {
        methods.setError('logo', { message: t('gift-card.validation.required') });
        return;
      }

      await save.mutateAsync({
        id: brand?.gift_card_brand_uuid,
        data: {
          ...values,
          description_fa: values.description_fa || null,
          // Only a create takes a slug; empty lets the API derive it from the name.
          ...(!brand && slug ? { slug } : {}),
          category_type: values.category_type as GiftCardCategoryType,
          display_position: Number(values.display_position),
          logo_file_uuid: logoFileUuid,
        },
      });
      toast.success(tMessages('gift-card.saved'));
      onClose();
    } catch {
      // the axios interceptor toasts
    }
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {t(brand ? 'gift-card.platforms.edit' : 'gift-card.platforms.create')}
      </DialogTitle>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogContent>
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid size={12}>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                <Field.UploadAvatar
                  name="logo"
                  accept={{ 'image/png': [], 'image/jpeg': [], 'image/gif': [] }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {t('gift-card.fields.logo')}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text name="name" label={t('gift-card.fields.name')} dir="ltr" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text name="name_fa" label={t('gift-card.fields.name-fa')} />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="slug"
                label={t('gift-card.fields.slug')}
                // Only the value is LTR: `dir` on the field would also flip the Persian help text.
                slotProps={{ htmlInput: { dir: 'ltr' } }}
                disabled={!!brand}
                helperText={t(
                  brand ? 'gift-card.fields.slug-locked' : 'gift-card.fields.slug-help'
                )}
              />
            </Grid>
            <Grid size={12}>
              <Field.Text
                name="description_fa"
                label={t('gift-card.fields.description-fa')}
                helperText={t('gift-card.fields.description-fa-help')}
                multiline
                minRows={2}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Select name="category_type" label={t('gift-card.fields.category')}>
                {CATEGORIES.map((category) => (
                  <MenuItem key={category} value={category}>
                    {t(`gift-card.category.${category}`)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="display_position"
                type="number"
                label={t('gift-card.fields.position')}
              />
            </Grid>
            <Grid size={12}>
              {/* Stored as markdown: the user panel renders it, so bold, lists and links survive. */}
              <Typography
                id="brand-instructions-label"
                variant="subtitle2"
                component="label"
                sx={{ display: 'block', mb: 1 }}
              >
                {t('gift-card.fields.instructions')}
              </Typography>
              <Field.Editor
                name="redemption_instructions_fa"
                placeholder={t('gift-card.fields.instructions-placeholder')}
                helperText={t('gift-card.fields.instructions-help')}
                editorProps={{
                  attributes: { 'aria-labelledby': 'brand-instructions-label', dir: 'auto' },
                }}
                sx={{ maxHeight: 360 }}
              />
            </Grid>
            <Grid size={12}>
              <Field.Switch name="is_bestseller" label={t('gift-card.fields.bestseller')} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            {t('gift-card.actions.cancel')}
          </Button>
          <Button variant="contained" type="submit" loading={save.isPending || upload.isPending}>
            {t('gift-card.actions.save')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
