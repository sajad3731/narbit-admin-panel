import type { FormValues } from './schema';
import type { ColorType, DeviceType } from 'src/api/generated/api';

import { CirclePlus } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { useMutationQueue } from 'src/domains/ui-components/elements/hooks/useMutationQueue';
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
  // TODO: need to add
  const [confirmDialog, setConfirmDialog] = useState<
    'ACTIVATION' | 'DE_ACTIVATION' | 'DELETE' | null
  >(null);

  // ========================= HOOKS ========================= //
  const { t } = useTranslate('common');
  const { id } = useParams();
  const { enqueue, isProcessing } = useMutationQueue();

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
    methods.reset();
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
  const { mutateAsync: toggleComponent } = useToggleComponent();
  const { mutateAsync: createElement } = useCreateElement();
  const { mutateAsync: updateElement } = useUpdateElement();
  const { mutateAsync: deleteElement } = useDeleteElement();

  const groupList = elementsData?.grouped || [];
  const isLoading = isProcessing || componentDataLoading || elementsDataLoading;

  // ==================== COMPONENT ACTIVATION TOGGLE ==================== //
  useEffect(() => {
    if (typeof componentData?.isActive !== 'boolean') return;
    setIsComponentActive(componentData.isActive);
  }, [componentData]);
  const switchBtnOnChange:
    | ((event: ChangeEvent<HTMLInputElement, Element>, checked: boolean) => void)
    | undefined = (event, checked) => {
    if (!id) return;
    enqueue({
      id: 'toggle-component',
      execute: () => toggleComponent({ id, isActive: checked }),
    });
  };

  // ========================= SUBMIT ========================= //
  const formSubmitHandler = (values: FormValues) => {
    if (selectedImageId) {
      enqueue({
        id: `update-${selectedImageId}`,
        execute: () => updateElement({ id: selectedImageId, ...values }),
        onSuccess: restart,
      });
    } else {
      const date = new Date();
      enqueue({
        id: `create-${date.getDate()}`,
        execute: () => createElement({ id, ...values }),
        onSuccess: restart,
      });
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
      arrayOfIds.forEach((i) => {
        enqueue({
          id: `${isDeleting ? 'delete' : 'update'}-${id}`,
          execute: () => (isDeleting ? deleteElement(i) : updateElement({ id: i, ...newValues })),
        });
      });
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
  // const renderConfirmDialog = () => {
  //   let onClose: ConfirmDialogProps['onClose'] = () => {};
  //   let confirmDialogTitle: string = '';
  //   let content: ConfirmDialogProps['content'] = '';
  //   let action: ConfirmDialogProps['action'] = <Button />;

  //   switch (confirmDialog) {
  //     case 'ACTIVATION':
  //       onClose = () => {};
  //       confirmDialogTitle = '';
  //       content = '';
  //       action = <Button onClick={() => {}}>{t('confirm')}</Button>;
  //       break;
  //     case 'DE_ACTIVATION':
  //       onClose = () => {};
  //       confirmDialogTitle = '';
  //       content = '';
  //       action = <Button onClick={() => {}}>{t('confirm')}</Button>;
  //       break;
  //     case 'DELETE':
  //       onClose = () => {};
  //       confirmDialogTitle = '';
  //       content = '';
  //       action = <Button onClick={() => {}}>{t('confirm')}</Button>;
  //       break;
  //     default:
  //       break;
  //   }

  //   return (
  //     <ConfirmDialog
  //       open={Boolean(confirmDialog)}
  //       onClose={onClose}
  //       title={confirmDialogTitle}
  //       content={content}
  //       action={action}
  //     />
  //   );
  // };

  return (
    <>
      {/* ---------------------- BREADCRUMBS ---------------------- */}
      <CustomBreadcrumbs
        links={[
          { name: t('banner-pages'), href: paths.banners.root },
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
                disabled={componentDataLoading}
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
                    disabled={isProcessing}
                  />
                }
                label={t(isComponentActive ? 'active' : 'not-active')}
              />
            </Stack>
          </Stack>
          <Button
            disabled={isProcessing}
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
            minHeight={groupList.length > 0 ? 300 : undefined}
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
      {/* {renderConfirmDialog()} */}
    </>
  );
};

export default Banner;
