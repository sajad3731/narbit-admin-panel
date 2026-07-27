import type { FC } from 'react';
import type { DialogProps } from '@mui/material';

import { toast } from 'sonner';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Grid,
  Radio,
  Stack,
  Button,
  Dialog,
  FormLabel,
  RadioGroup,
  IconButton,
  FormControl,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  MenuItem,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { CurrencyType } from '@/api/generated/api';
import { useCreateFaq } from '@/domains/content/faqs/hooks/useCreateFaq';
import { useFaq } from '@/domains/content/faqs/hooks/useFaq';
import { useUpdateFaq } from '@/domains/content/faqs/hooks/useUpdateFaq';
import { useSearchCategories } from '@/domains/content/categories/hooks/useSearchCategories';

import { Form, Field } from '@/components/hook-form';

import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import {
  type FaqScope,
  getModalSchema,
  modalDefaultValues,
  type ModalFormValues,
} from '@/pages/content/faqs/schema';

// ----------------------------------------------------------------------

interface FaqModalProps extends Omit<DialogProps, 'id'> {
  id?: string | null;
}

export const FaqModal: FC<FaqModalProps> = ({ id, ...dialogProps }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const { data: faq } = useFaq(id);

  const methods = useForm<ModalFormValues>({
    resolver: zodResolver(getModalSchema(t) as any),
    defaultValues: modalDefaultValues,
  });

  const scope = useWatch({ control: methods.control, name: 'scope' });

  const { can } = useRoles();
  const canReadCategories = can(PERM.searchCoinCategoriesApiV1AdminContentCategoriesGet);

  // Only fetch categories when the user can read them — otherwise the backend
  // returns 403 for a faq-only role.
  const { data: categoriesData } = useSearchCategories(
    {
      page: 0,
      rowsPerPage: 100,
      includeDeleted: false,
    },
    { query: { enabled: canReadCategories } }
  );

  useEffect(() => {
    if (faq) {
      let s: FaqScope = 'global';
      if (faq.currencyType) s = 'coin';
      else if (faq.coinCategoryId) s = 'category';
      methods.reset({
        question: faq.question,
        answer: faq.answer,
        displayOrder: faq.displayOrder,
        isPublished: faq.isPublished,
        scope: s,
        currencyType: faq.currencyType,
        coinCategoryId: faq.coinCategoryId,
      });
    } else {
      methods.reset(modalDefaultValues);
    }
  }, [faq, methods]);

  useEffect(() => {
    if (scope === 'global') {
      methods.setValue('currencyType', null);
      methods.setValue('coinCategoryId', null);
    } else if (scope === 'coin') {
      methods.setValue('coinCategoryId', null);
    } else if (scope === 'category') {
      methods.setValue('currencyType', null);
    }
  }, [scope, methods]);

  const close = () => {
    methods.reset(modalDefaultValues);
    dialogProps.onClose?.({}, 'escapeKeyDown');
  };

  const { mutateAsync: createAsync, isPending: createLoading } = useCreateFaq(() => {
    toast.success(tMessages('content.created'));
    close();
  });

  const { mutateAsync: updateAsync, isPending: updateLoading } = useUpdateFaq(() => {
    toast.success(tMessages('content.updated'));
    close();
  });

  const onSubmit = async (values: ModalFormValues) => {
    const payload = {
      question: values.question,
      answer: values.answer,
      displayOrder: values.displayOrder,
      isPublished: values.isPublished,
      currencyType: values.currencyType,
      coinCategoryId: values.coinCategoryId,
    };
    try {
      if (faq) {
        await updateAsync({ id: faq.id, ...payload });
      } else {
        await createAsync(payload);
      }
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Dialog {...dialogProps} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {faq ? t('content.edit-faq') : t('content.create-faq')}
        <IconButton size="small" onClick={close} edge="end">
          <X />
        </IconButton>
      </DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid
            container
            columnSpacing={2}
            rowSpacing={3}
            sx={{
              py: 1,
            }}
          >
            <Grid size={{ xs: 12 }}>
              <Field.Text name="question" label={t('content.faq.question')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Field.Text name="answer" label={t('content.faq.answer')} multiline rows={4} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text
                name="displayOrder"
                type="number"
                label={t('content.faq.display-order')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Switch name="isPublished" label={t('content.is-published')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControl>
                <FormLabel>{t('content.faq.scope')}</FormLabel>
                <RadioGroup
                  row
                  value={scope}
                  onChange={(_, value) =>
                    methods.setValue('scope', value as FaqScope, { shouldValidate: true })
                  }
                >
                  <FormControlLabel
                    value="global"
                    control={<Radio />}
                    label={t('content.faq.scope-global')}
                  />
                  <FormControlLabel
                    value="coin"
                    control={<Radio />}
                    label={t('content.faq.scope-coin')}
                  />
                  <FormControlLabel
                    value="category"
                    control={<Radio />}
                    label={t('content.faq.scope-category')}
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
            {scope === 'coin' && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Select name="currencyType" label={t('content.article.currency-type')}>
                  <MenuItem value="" />
                  {Object.values(CurrencyType).map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
            )}
            {scope === 'category' && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field.Select name="coinCategoryId" label={t('content.article.coin-category')}>
                  <MenuItem value="" />
                  {(categoriesData?.rows ?? []).map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.nameFa}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" onClick={close}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={createLoading || updateLoading}>
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};
