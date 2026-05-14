import type { FormValues } from './schema';

import { CirclePlus } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { type FC, useMemo, useState, useEffect, type ChangeEvent } from 'react';

import {
  Box,
  Grid,
  Paper,
  Stack,
  Button,
  Switch,
  Typography,
  FormControlLabel,
} from '@mui/material';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useUiComponent } from 'src/domains/ui-components/hooks/useComponent';
import { useToggleComponent } from 'src/domains/ui-components/hooks/useToggleCpomponent';
import { useCreateElement } from 'src/domains/ui-components/elements/hooks/useCreateElement';
import { useDeleteElement } from 'src/domains/ui-components/elements/hooks/useDeleteElement';
import { useUpdateElement } from 'src/domains/ui-components/elements/hooks/useUpdateElement';
import { useListOfElements } from 'src/domains/ui-components/elements/hooks/useListOfElements';

import { toast } from 'src/components/snackbar';
import { Form } from 'src/components/hook-form/form-provider';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { defaultValues, getFormSchema } from './schema';
import { BannerGroup } from './components/box/banner-group';
import { BannerImageBox } from './components/box/banner-Image-box';
import { CreateBannerModal } from './components/modal/create-banner';
import { CreateElementModal } from './components/modal/create-element';

const Banner: FC = () => {
  // ========================= STATES ========================= //
  const [groupIds, setGroupIds] = useState<string[] | null>(null);
  const [createBannerModal, setCreateBannerModal] = useState(false);
  const [createElementModal, setCreateElementModal] = useState(false);
  const [activeComponent, setActiveComponent] = useState(false);

  // ========================= HOOKS ========================= //
  const { t } = useTranslate('common');
  const { id } = useParams();

  // ========================= APIs ========================= //
  const { data: componentData, isFetching: componentDataLoading } = useUiComponent(id, {
    query: { enabled: !!id },
  });
  const { data: elementsData, isFetching: elementsDataLoading } = useListOfElements(id, undefined, {
    query: { enabled: !!id },
  });
  const { mutateAsync: toggleComponent, isPending: toggleComponentLoading } = useToggleComponent();
  const { mutateAsync: createElement, isPending: createElementLoading } = useCreateElement(() => {
    methods.reset();
  });
  const { mutateAsync: deleteElement, isPending: deleteElementLoading } = useDeleteElement();
  const { mutateAsync: updateElement, isPending: updateElementLoading } = useUpdateElement();

  const listOfGroupedElements = elementsData?.grouped || [];

  // ========== UPDATE COMPONENT ACTIVATION STATE WITH FETCHED DATA ========== //
  useEffect(() => {
    if (typeof componentData?.isActive !== 'boolean') return;
    setActiveComponent(componentData.isActive);
  }, [componentData]);

  // ================= COMPONENT ACTION TOGGLE ================= //
  const switchBtnOnChange:
    | ((event: ChangeEvent<HTMLInputElement, Element>, checked: boolean) => void)
    | undefined = (event, checked) => {
    if (!id) return;
    toggleComponent({ id, isActive: checked });
  };

  // ========================= FORM ========================= //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onChange',
  });

  // ========================= WATCHED FORM VALUES ========================= //
  const link = useWatch({ control: methods.control, name: 'link' });
  const title = useWatch({ control: methods.control, name: 'title' });

  // ========================= WHEN SHOW GROUP PLACEHOLDER ========================= //
  const showGroupPlaceholder = useMemo(
    () => Boolean((link || title) && !createBannerModal),
    [createBannerModal, link, title]
  );

  // ========================= FORM SUBMIT ========================= //
  const createBannerHandler = (values: FormValues) => {
    if (!id) return;
    if (groupIds) {
      updateGroupElement(values);
    } else {
      createElement({ id, ...values });
    }
  };

  // ========================= QUERY CLIENT ========================= //
  const queryClient = useQueryClient();

  // ========================= DELETE GROUP ELEMENTS ========================= //
  const deleteGroupElement = async () => {
    if (!groupIds) return;
    try {
      const results = await Promise.allSettled([
        deleteElement(groupIds[0]),
        deleteElement(groupIds[1]),
        deleteElement(groupIds[2]),
        deleteElement(groupIds[3]),
      ]);

      queryClient.invalidateQueries({
        predicate: (query) => {
          const queryKey = String(query.queryKey[0] || '');
          return queryKey.includes('/api/v1/admin/ui-component-configs');
        },
      });

      const failures = results.filter((r) => r.status === 'rejected');
      if (failures.length > 0) {
        toast.warning(t('banner-group-partial-remove-error', { count: failures.length }));
      } else {
        toast.success(t('banner-group-remove-success', { count: failures.length }));
      }
    } catch (error) {
      console.error(error);
      toast.error(t('banner-save-error'));
    } finally {
      setGroupIds(null);
    }
  };

  // ========================= UPDATE GROUP ELEMENTS ========================= //
  const updateGroupElement = async (values: FormValues) => {
    if (!groupIds) return;

    const newValues = {
      order: values.order,
      link: values.link,
      title: values.title,
    };

    try {
      const results = await Promise.allSettled([
        updateElement({ id: groupIds[0], ...newValues }),
        updateElement({ id: groupIds[1], ...newValues }),
        updateElement({ id: groupIds[2], ...newValues }),
        updateElement({ id: groupIds[3], ...newValues }),
      ]);

      queryClient.invalidateQueries({
        predicate: (query) => {
          const queryKey = String(query.queryKey[0] || '');
          return queryKey.includes('/api/v1/admin/ui-component-configs');
        },
      });

      const failures = results.filter((r) => r.status === 'rejected');
      if (failures.length > 0) {
        toast.warning(t('banner-group-partial-remove-error', { count: failures.length }));
      } else {
        toast.success(t('banner-group-remove-success', { count: failures.length }));
      }
    } catch (error) {
      console.error(error);
      toast.error(t('banner-save-error'));
    } finally {
      setGroupIds(null);
    }
  };

  // ========================= RENDER ========================= //
  return (
    <>
      {/* ---------------------- BREADCRUMBS ---------------------- */}
      <CustomBreadcrumbs
        links={[
          { name: t('banner-pages'), href: paths.configs.banners.root },
          { name: componentData?.type ? t(`ui-components.${componentData?.type}`) : t('unknown') },
        ]}
        sx={{ my: 3 }}
      />
      {/* ---------------------- HEADER PAPER ---------------------- */}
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
          <Button
            variant="outlined"
            startIcon={<CirclePlus size={16} strokeWidth={1} />}
            onClick={() => {
              methods.reset(defaultValues);
              setCreateBannerModal(true);
            }}
          >
            {t('create-new-banner')}
          </Button>
        </Stack>
      </Paper>
      {/* ---------------------- ALREADY EXISTED GROUPS ---------------------- */}
      <Stack direction="column" px={{ xs: 0, lg: 2.1 }} mt={3}>
        {listOfGroupedElements.map(({ items, ...rest }, index) => (
          <BannerGroup
            key={`${rest.title || ''}_${rest.link || ''}_${rest.order}_${index}`}
            {...rest}
            onSwitch={() => {
              setGroupIds(items.map((i) => i.id));
              deleteGroupElement();
            }}
            onDelete={() => {
              setGroupIds(items.map((i) => i.id));
              deleteGroupElement();
            }}
            onEdit={() => {
              methods.reset(rest);
              setGroupIds(items.map((i) => i.id));
              setCreateBannerModal(true);
            }}
          >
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
      {/* ---------------------- NEW GROUP ---------------------- */}
      <Box px={{ xs: 0, lg: 2.1 }}>
        <Form methods={methods}>
          {showGroupPlaceholder && (
            <BannerGroup
              link={link}
              title={title}
              onDelete={() => {
                methods.reset(defaultValues);
              }}
              onEdit={() => {
                setGroupIds(null);
                setCreateBannerModal(true);
              }}
            >
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <BannerImageBox
                    color="DARK"
                    device="DESKTOP"
                    onClick={() => {
                      methods.setValue('color', 'DARK');
                      methods.setValue('device', 'DESKTOP');
                      setCreateElementModal(true);
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <BannerImageBox
                    color="LIGHT"
                    device="DESKTOP"
                    onClick={() => {
                      methods.setValue('color', 'LIGHT');
                      methods.setValue('device', 'DESKTOP');
                      setCreateElementModal(true);
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <BannerImageBox
                    color="DARK"
                    device="MOBILE"
                    onClick={() => {
                      methods.setValue('color', 'DARK');
                      methods.setValue('device', 'MOBILE');
                      setCreateElementModal(true);
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <BannerImageBox
                    color="LIGHT"
                    device="DESKTOP"
                    onClick={() => {
                      methods.setValue('color', 'LIGHT');
                      methods.setValue('device', 'DESKTOP');
                      setCreateElementModal(true);
                    }}
                  />
                </Grid>
              </Grid>
            </BannerGroup>
          )}

          {/* ---------------------- MODALS ---------------------- */}
          <CreateBannerModal
            open={createBannerModal}
            onClose={() => {
              setGroupIds(null);
              setCreateBannerModal(false);
            }}
          />
          <CreateElementModal
            open={createElementModal}
            onClose={() => setCreateElementModal(false)}
            onSubmit={methods.handleSubmit(createBannerHandler)}
          />
        </Form>
      </Box>
    </>
  );
};

export default Banner;
