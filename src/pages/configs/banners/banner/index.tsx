import type { FormValues } from './schema';
import type { ColorType, DeviceType } from 'src/api/generated/api';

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
  CircularProgress,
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
import {
  BANNER_GROUP_POSITIONS,
  type MappedSearchUiElements,
} from 'src/domains/ui-components/elements/mappers/list-of-elements.mapper';

import { toast } from 'src/components/snackbar';
import { Form } from 'src/components/hook-form/form-provider';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ImageBox } from './components/box/image-box';
import { defaultValues, getFormSchema } from './schema';
import { GroupCard } from './components/box/group-card';
import { CreateGroupModal } from './components/modal/create-group';
import { CreateElementModal } from './components/modal/create-element';

export const normalizeItems = (items: MappedSearchUiElements[]) =>
  BANNER_GROUP_POSITIONS.map((pos) =>
    items.find((item) => item.color === pos.color && item.device === pos.device)
  );

const Banner: FC = () => {
  // ========================= STATES ========================= //
  const [createGroupModal, setCreateGroupModal] = useState(false);
  const [createElementModal, setCreateElementModal] = useState(false);
  const [isComponentActive, setIsComponentActive] = useState(false);
  const [ids, setIds] = useState<string[] | null>(null);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);

  // ========================= HOOKS ========================= //
  const { t } = useTranslate('common');
  const { id } = useParams();

  // ========================= FORM ========================= //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onChange',
  });
  const link = useWatch({ control: methods.control, name: 'link' });
  const title = useWatch({ control: methods.control, name: 'title' });
  const showGroupPlaceholder = useMemo(
    () => Boolean((link || title) && !createGroupModal && !ids && !selectedImageId),
    [createGroupModal, ids, link, selectedImageId, title]
  );

  // ========================= RESTART COMPONENT ========================= //
  const restart = () => {
    setCreateGroupModal(false);
    setCreateElementModal(false);
    setIds(null);
    setSelectedImageId(null);
    methods.reset(defaultValues);
    // *Component activation status sync with API
    // setIsComponentActive(false);
  };

  // ========================= APIs ========================= //
  const { data: componentData, isFetching: componentDataLoading } = useUiComponent(id, {
    query: { enabled: !!id },
  });
  const { data: elementsData, isFetching: elementsDataLoading } = useListOfElements(id, undefined, {
    query: { enabled: !!id },
  });
  const { mutateAsync: toggleComponent, isPending: toggleComponentLoading } =
    useToggleComponent(restart);
  const { mutateAsync: createElement, isPending: createElementLoading } = useCreateElement(restart);
  const { mutateAsync: deleteElement, isPending: deleteElementLoading } = useDeleteElement(restart);
  const { mutateAsync: updateElement, isPending: updateElementLoading } = useUpdateElement(restart);
  const queryClient = useQueryClient();
  const groupList = elementsData?.grouped || [];
  const isLoading =
    elementsDataLoading ||
    toggleComponentLoading ||
    createElementLoading ||
    deleteElementLoading ||
    updateElementLoading;

  // ==================== COMPONENT ACTIVATION TOGGLE ==================== //
  useEffect(() => {
    if (typeof componentData?.isActive !== 'boolean') return;
    setIsComponentActive(componentData.isActive);
  }, [componentData]);
  const switchBtnOnChange:
    | ((event: ChangeEvent<HTMLInputElement, Element>, checked: boolean) => void)
    | undefined = (event, checked) => {
    if (!id) return;
    toggleComponent({ id, isActive: checked });
  };

  // ========================= SUBMIT ========================= //
  const formSubmitHandler = (values: FormValues) => {
    if (!id) return;
    if (selectedImageId) {
      updateElement({ id: selectedImageId, ...values });
    } else {
      setSelectedImageId(null);
      createElement({ id, ...values });
    }
  };

  // ========================= ELEMENTS GROUP EVENTS ========================= //
  const updateGroupElements = async (
    arrayOfIds: string[],
    values?: FormValues,
    isActive?: boolean,
    isDeleting?: boolean
  ) => {
    const newValues =
      typeof isActive === 'boolean'
        ? {
            isActive,
          }
        : values
          ? {
              order: values.order,
              link: values.link,
              title: values.title,
            }
          : {};

    try {
      const results = await Promise.allSettled(
        isDeleting
          ? [
              arrayOfIds[0] && deleteElement(arrayOfIds[0]),
              arrayOfIds[1] && deleteElement(arrayOfIds[1]),
              arrayOfIds[2] && deleteElement(arrayOfIds[2]),
              arrayOfIds[3] && deleteElement(arrayOfIds[3]),
            ]
          : [
              arrayOfIds[0] && updateElement({ id: arrayOfIds[0], ...newValues }),
              arrayOfIds[1] && updateElement({ id: arrayOfIds[1], ...newValues }),
              arrayOfIds[2] && updateElement({ id: arrayOfIds[2], ...newValues }),
              arrayOfIds[3] && updateElement({ id: arrayOfIds[3], ...newValues }),
            ]
      );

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
        toast.success(t('request-was-successful'));
      }
    } catch (error) {
      console.error(error);
      toast.error(t('banner-save-error'));
    } finally {
      setIds(null);
    }
  };

  // ========================= ELEMENT EVENTS ========================= //
  const imageOnClick = (
    color: ColorType,
    device: DeviceType,
    formValues?: FormValues,
    imageId?: string
  ) => {
    if (formValues) {
      methods.reset(formValues);
    } else {
      methods.setValue('color', color);
      methods.setValue('device', device);
    }
    if (imageId) {
      setSelectedImageId(imageId);
    }
    setCreateElementModal(true);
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
              bgcolor={isComponentActive ? 'success.lighter' : 'action.hover'}
              borderRadius={1}
            >
              <FormControlLabel
                disabled={componentDataLoading || toggleComponentLoading}
                sx={{ m: 0.5 }}
                slotProps={{
                  typography: {
                    sx: {
                      color: isComponentActive ? 'success.main' : 'action.disable',
                    },
                  },
                }}
                control={
                  <Switch
                    name={t(isComponentActive ? 'active' : 'not-active')}
                    size="small"
                    color={isComponentActive ? 'success' : 'default'}
                    checked={isComponentActive}
                    onChange={switchBtnOnChange}
                  />
                }
                label={t(isComponentActive ? 'active' : 'not-active')}
              />
            </Stack>
          </Stack>
          <Button
            disabled={isLoading}
            variant="outlined"
            startIcon={<CirclePlus size={16} strokeWidth={1} />}
            onClick={() => {
              methods.reset(defaultValues);
              setIds(null);
              setCreateGroupModal(true);
            }}
          >
            {t('create-new-banner')}
          </Button>
        </Stack>
      </Paper>
      {/* ---------------------- SERVER GROUPS ---------------------- */}
      <Stack direction="column" px={{ xs: 0, lg: 2.1 }} mt={3} position="relative" gap={3}>
        {isLoading && (
          <Stack
            width="100%"
            height="100%"
            sx={{ inset: 0, backdropFilter: 'blur(2px)' }}
            alignItems="center"
            justifyContent="center"
            position="absolute"
            zIndex={10}
          >
            <CircularProgress />
          </Stack>
        )}
        {groupList.map(({ items, ...rest }, index) => {
          const normalizedItems = normalizeItems(items); // [item | undefined, item | undefined, ...]

          return (
            <GroupCard
              key={`${rest.title || ''}_${rest.link || ''}_${rest.order}_${index}`}
              {...rest}
              isActive={items[0].isActive}
              onSwitch={(switchNewValue) => {
                updateGroupElements(
                  items.map((i) => i.id),
                  undefined,
                  switchNewValue,
                  false
                );
              }}
              onDelete={() => {
                updateGroupElements(
                  items.map((i) => i.id),
                  undefined,
                  undefined,
                  true
                );
              }}
              onEdit={() => {
                setIds(items.map((i) => i.id));
                methods.reset(rest);
                setCreateGroupModal(true);
              }}
            >
              <Grid container spacing={2}>
                {normalizedItems.map((normalizedItem, idx) => (
                  <Grid key={idx} size={{ xs: 12, md: 6 }}>
                    {normalizedItem ? (
                      <ImageBox
                        {...normalizedItem}
                        onEdit={() => {
                          imageOnClick(
                            normalizedItem.color,
                            normalizedItem.device,
                            normalizedItem,
                            normalizedItem.id
                          );
                        }}
                      />
                    ) : (
                      <ImageBox
                        onClick={() => {
                          imageOnClick(
                            BANNER_GROUP_POSITIONS[idx].color,
                            BANNER_GROUP_POSITIONS[idx].device,
                            {
                              ...rest,
                              color: BANNER_GROUP_POSITIONS[idx].color,
                              device: BANNER_GROUP_POSITIONS[idx].device,
                            }
                          );
                        }}
                        color={BANNER_GROUP_POSITIONS[idx].color}
                        device={BANNER_GROUP_POSITIONS[idx].device}
                      />
                    )}
                  </Grid>
                ))}
              </Grid>
            </GroupCard>
          );
        })}
      </Stack>
      {/* ---------------------- NEW GROUP ---------------------- */}
      <Box px={{ xs: 0, lg: 2.1 }} mt={2}>
        <Form methods={methods}>
          {showGroupPlaceholder && (
            <GroupCard
              link={link}
              title={title}
              onDelete={() => {
                methods.reset(defaultValues);
              }}
              onEdit={() => {
                setIds(null);
                setCreateGroupModal(true);
              }}
            >
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <ImageBox
                    color="DARK"
                    device="DESKTOP"
                    onClick={() => imageOnClick('DARK', 'DESKTOP')}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <ImageBox
                    color="LIGHT"
                    device="DESKTOP"
                    onClick={() => imageOnClick('LIGHT', 'DESKTOP')}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <ImageBox
                    color="DARK"
                    device="MOBILE"
                    onClick={() => imageOnClick('DARK', 'MOBILE')}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <ImageBox
                    color="LIGHT"
                    device="MOBILE"
                    onClick={() => imageOnClick('LIGHT', 'MOBILE')}
                  />
                </Grid>
              </Grid>
            </GroupCard>
          )}

          {/* ---------------------- MODALS ---------------------- */}
          <CreateGroupModal
            itemsCount={groupList ? groupList.length + 1 : undefined}
            open={createGroupModal}
            onClose={() => {
              setCreateGroupModal(false);
            }}
            onSubmit={() => {
              if (!ids) return;
              updateGroupElements(ids, methods.getValues());
            }}
          />
          <CreateElementModal
            open={createElementModal}
            onClose={() => {
              setCreateElementModal(false);
              // methods.reset(defaultValues);
            }}
            onSubmit={methods.handleSubmit(formSubmitHandler)}
          />
        </Form>
      </Box>
    </>
  );
};

export default Banner;
