import type { FormValues } from './schema';

import { CirclePlus } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useMemo, useState, useEffect, type ChangeEvent } from 'react';

import { Grid, Paper, Stack, Button, Switch, Typography, FormControlLabel } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useUiComponent } from 'src/domains/ui-components/hooks/useComponent';
import { useToggleComponent } from 'src/domains/ui-components/hooks/useToggleCpomponent';
import { useListOfElements } from 'src/domains/ui-components/elements/hooks/useListOfElements';

import { Form } from 'src/components/hook-form/form-provider';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { defaultValues, getFormSchema } from './schema';
import { BannerGroup } from './components/box/banner-group';
import { BannerImageBox } from './components/box/banner-Image-box';
import { CreateBannerModal } from './components/modal/create-banner';

interface BannerProps {}

const Banner: FC<BannerProps> = () => {
  const [createBannerModal, setCreateBannerModal] = useState(false);

  const [activeComponent, setActiveComponent] = useState(false);
  const { t } = useTranslate('common');

  const { id } = useParams();

  const { data: componentData, isFetching: componentDataLoading } = useUiComponent(id, {
    query: { enabled: !!id },
  });
  const { data: elementsData, isFetching: elementsDataLoading } = useListOfElements(id, undefined, {
    query: { enabled: !!id },
  });
  const listOfGroupedElements = elementsData?.grouped || [];
  const { mutateAsync: toggleComponent, isPending: toggleComponentLoading } = useToggleComponent();

  useEffect(() => {
    if (typeof componentData?.isActive !== 'boolean') return;
    setActiveComponent(componentData.isActive);
  }, [componentData]);

  const switchBtnOnChange:
    | ((event: ChangeEvent<HTMLInputElement, Element>, checked: boolean) => void)
    | undefined = (event, checked) => {
    if (!id) return;
    toggleComponent({ id, isActive: checked });
  };

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onChange',
  });

  const link = useWatch({ control: methods.control, name: 'link' });
  const title = useWatch({ control: methods.control, name: 'title' });

  // const  = useWatch({ control: methods.control, name: 'title' });

  const showGroupPlaceholder = useMemo(() => {}, []);

  const createBannerHandler = (values: FormValues) => {};

  return (
    <>
      <CustomBreadcrumbs
        links={[
          { name: t('banner-pages'), href: paths.configs.banners.root },
          { name: t(`ui-components.${componentData?.type}`) || t('unknown') },
        ]}
        sx={{ my: 3 }}
      />
      <Paper sx={{ p: 3 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" gap={1}>
            <Typography variant="h5">
              {componentData?.type ? t(`ui-components.${componentData?.type}`) : '-'}
            </Typography>
            <Stack
              alignItems="center"
              justifyContent="center"
              pr={1}
              bgcolor={activeComponent ? 'success.lighter' : 'action.hover'}
              borderRadius={1}
            >
              <FormControlLabel
                disabled={componentDataLoading || toggleComponentLoading}
                sx={{ m: 0.5 }}
                slotProps={{
                  typography: {
                    sx: {
                      color: activeComponent ? 'success.main' : 'action.disable',
                    },
                  },
                }}
                control={
                  <Switch
                    name={t(activeComponent ? 'active' : 'not-active')}
                    size="small"
                    color={activeComponent ? 'success' : 'default'}
                    checked={activeComponent}
                    onChange={switchBtnOnChange}
                  />
                }
                label={t(activeComponent ? 'active' : 'not-active')}
              />
            </Stack>
          </Stack>
          <Button variant="outlined" startIcon={<CirclePlus size={16} strokeWidth={1} />}>
            {t('create-new-banner')}
          </Button>
        </Stack>
      </Paper>
      {/* ========================= ALREADY EXISTED GROUPS ========================= */}
      <Stack direction="column" p={{ xs: 0, lg: 2.1 }} mt={3}>
        {listOfGroupedElements.map(({ items, ...others }, index) => (
          <BannerGroup {...others} onSwitch={() => {}} onDelete={() => {}} onEdit={() => {}}>
            <Grid container spacing={2}>
              {items.map((item) => (
                <Grid size={{ xs: 12, md: 6 }}>
                  <BannerImageBox {...item} />
                </Grid>
              ))}
            </Grid>
          </BannerGroup>
        ))}
      </Stack>
      {/* ========================= NEW GROUP ========================= */}
      <Form methods={methods}>
        <Stack direction="column" p={{ xs: 0, lg: 2.1 }} mb={3}>
          <BannerGroup link={link} title={title}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <BannerImageBox color="DARK" device="DESKTOP" />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <BannerImageBox color="LIGHT" device="DESKTOP" />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <BannerImageBox color="DARK" device="MOBILE" />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <BannerImageBox color="LIGHT" device="DESKTOP" />
              </Grid>
            </Grid>
          </BannerGroup>
        </Stack>
        <CreateBannerModal open={createBannerModal} onClose={() => setCreateBannerModal(false)} />
      </Form>
    </>
  );
};

export default Banner;
