import type { ColorType, DeviceType } from '@/api/generated/api';
import { useEffect, useMemo, type FC } from 'react';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { CirclePlus } from 'lucide-react';
import { useForm } from 'react-hook-form';

import {
  Box,
  Button,
  FormControlLabel,
  Grid,
  Paper,
  Stack,
  Switch,
  Typography,
} from '@mui/material';

import { useParams } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { useSearchElements } from '@/domains/ui-components/elements/hooks/useSearchElements';
import {
  BANNER_GROUP_POSITIONS,
  elementsGrouper,
  type MappedSearchUiElements,
} from '@/domains/ui-components/elements/mappers/list-of-elements.mapper';
import { useUiComponent } from '@/domains/ui-components/hooks/useComponent';
import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Form } from '@/components/hook-form/form-provider';
import { LoadingSection } from '@/components/loading-section';

import { GroupCard } from './components/box/group-card';
import { ImageBox } from './components/box/image-box';
import { CreateElementModal } from './components/modal/create-element';
import { CreateGroupModal } from './components/modal/create-group';
import type { GroupFormValues } from './components/modal/schema';
import { useBannerEditor } from './components/use-banner-editor';
import { useBannerMutations } from './components/use-banner-mutations';
import { defaultValues, getFormSchema } from './schema';

// ---------------------------------------------------------------------------- //

export const normalizeItems = (items: MappedSearchUiElements[]) =>
  BANNER_GROUP_POSITIONS.map((pos) =>
    items.find((item) => item.color === pos.color && item.device === pos.device)
  );

const Banner: FC = () => {
  const { t } = useTranslate('common');
  const { id } = useParams();

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
    mode: 'onChange',
  });

  // Return form + editor to a clean slate after a successful mutation batch.
  const resetEditor = () => {
    methods.reset(defaultValues);
    dispatch({ type: 'reset' });
  };

  const {
    isProcessing,
    toggleComponentActive,
    saveElement,
    updateGroupMeta,
    setGroupActive,
    deleteGroup,
  } = useBannerMutations(id, resetEditor);

  // ---------------------------- DATA ---------------------------- //
  const { data: componentData, isFetching: componentLoading } = useUiComponent(id, {
    query: { enabled: !!id },
  });
  const { data: elementsData, isFetching: elementsLoading } = useSearchElements(id, undefined, {
    query: { enabled: !!id },
  });

  const isLoading = isProcessing || componentLoading || elementsLoading;
  const isComponentActive = Boolean(componentData?.isActive);
  const componentTitle = componentData?.type ? t(`ui-components.${componentData.type}`) : '-';

  const [editor, dispatch] = useBannerEditor();

  // Element writes are per-endpoint: a reader keeps the banner visible but gets
  // no create/edit/delete affordance (the modals gate their submit separately).
  const { can } = useRoles();
  const canCreateElement = can(PERM.adminCreateUiElement);
  const canUpdateElement = can(PERM.adminUpdateUiElement);
  const canDeleteElement = can(PERM.adminDeleteUiElement);

  const groups = useMemo(() => elementsGrouper(elementsData?.items ?? []), [elementsData?.items]);

  // current draft metadata, if any
  const draft = editor.mode === 'draft' || editor.mode === 'creating-element' ? editor.draft : null;

  // the swap: once a server group matches the draft's metadata, the draft has
  // "landed" — drop it so we don't render it twice (fixes bug 1).
  const draftHasLanded =
    !!draft &&
    groups.some(
      (g) =>
        (g.link ?? null) === (draft.link ?? null) &&
        (g.title ?? null) === (draft.title ?? null) &&
        String(g.order) === String(draft.order)
    );

  useEffect(() => {
    if (draftHasLanded) dispatch({ type: 'reset' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftHasLanded]);

  const elementModalOpen = editor.mode === 'creating-element' || editor.mode === 'editing-element';

  // ---------------------------- HANDLERS ---------------------------- //
  const openCreateGroup = () => dispatch({ type: 'openCreateGroup' });

  const openEditGroup = (group: (typeof groups)[number]) => {
    dispatch({
      type: 'startEditGroup',
      elementIds: group.items.map((i) => i.id),
      draft: { title: group.title, link: group.link, order: group.order },
    });
  };

  // Open the element modal — seed color/device for a new image, or a full element for edit.
  const openElementEditor = (
    color: ColorType,
    device: DeviceType,
    element?: FormValues,
    elementId?: string
  ) => {
    if (element) methods.reset(element);
    else {
      methods.setValue('color', color);
      methods.setValue('device', device);
    }

    if (elementId) dispatch({ type: 'startEditElement', elementId });
    else if (editor.mode === 'draft') dispatch({ type: 'addElementToDraft' });
    else dispatch({ type: 'startEditElement', elementId: '' }); // create-on-existing path
  };

  const onSubmitElement = methods.handleSubmit((values) => {
    const editingId = editor.mode === 'editing-element' ? editor.elementId : null;
    saveElement(values, editingId || null);
  });

  const onSubmitGroupMeta = (values: GroupFormValues) => {
    const meta = { order: values.order, link: values.link, title: values.title };

    if (editor.mode === 'editing-group') {
      updateGroupMeta(editor.elementIds, meta); // writes to all elements
    } else {
      dispatch({ type: 'commitDraft', draft: meta });
    }
  };

  // ---------------------------- RENDER ---------------------------- //
  return (
    <>
      <CustomBreadcrumbs
        links={[{ name: t('banner-pages'), href: paths.banners.root }, { name: componentTitle }]}
        sx={{ my: 3 }}
      />
      {/* ---------------------- HEADER ---------------------- */}
      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Stack
            direction="row"
            sx={{
              gap: 1,
              alignItems: 'center',
            }}
          >
            <Typography variant="h5">{componentTitle}</Typography>
            <Stack
              sx={{
                alignItems: 'center',
                justifyContent: 'center',
                pr: 1,
                bgcolor: isComponentActive ? 'success.lighter' : 'action.hover',
                borderRadius: 1,
              }}
            >
              <Can perm={PERM.adminToggleUiComponentConfig}>
                <FormControlLabel
                  disabled={componentLoading || isProcessing}
                  sx={{ m: 0.5 }}
                  slotProps={{
                    typography: {
                      sx: { color: isComponentActive ? 'success.main' : 'action.disable' },
                    },
                  }}
                  control={
                    <Switch
                      name={t(isComponentActive ? 'active' : 'not-active')}
                      size="small"
                      color={isComponentActive ? 'success' : 'default'}
                      checked={isComponentActive}
                      onChange={(_, checked) => toggleComponentActive(checked)}
                      disabled={isProcessing}
                    />
                  }
                  label={t(isComponentActive ? 'active' : 'not-active')}
                />
              </Can>
            </Stack>
          </Stack>

          <Can perm={PERM.adminCreateUiElement}>
            <Button
              disabled={isProcessing}
              variant="outlined"
              startIcon={<CirclePlus size={16} strokeWidth={1} />}
              onClick={openCreateGroup}
            >
              {t('create-new-banner')}
            </Button>
          </Can>
        </Stack>
      </Paper>
      {/* ---------------------- SERVER GROUPS ---------------------- */}
      <Stack
        direction="column"
        sx={{
          px: { xs: 0, lg: 2.1 },
          mt: 3,
          position: 'relative',
          gap: 3,
        }}
      >
        <LoadingSection
          show={isLoading}
          stackProps={{ sx: { minHeight: groups.length > 0 ? 300 : undefined } }}
        />

        {groups.map((group, groupIndex) => {
          const { items, ...meta } = group;
          const elementIds = items.map((i) => i.id);
          const normalized = normalizeItems(items);

          return (
            <GroupCard
              key={`${meta.title || ''}_${meta.link || ''}_${meta.order}_${groupIndex}`}
              {...meta}
              isActive={items[0].isActive}
              onSwitch={canUpdateElement ? (next) => setGroupActive(elementIds, next) : undefined}
              onDelete={canDeleteElement ? () => deleteGroup(elementIds) : undefined}
              onEdit={canUpdateElement ? () => openEditGroup(group) : undefined}
            >
              <Grid container spacing={2} sx={{ justifyContent: 'center' }}>
                {normalized.map((element, idx) => {
                  const pos = BANNER_GROUP_POSITIONS[idx];

                  return (
                    <Grid key={`${pos.color}_${pos.device}`} size={{ xs: 12, md: 6 }}>
                      {element ? (
                        <ImageBox
                          {...element}
                          onEdit={
                            canUpdateElement
                              ? () =>
                                  openElementEditor(
                                    element.color,
                                    element.device,
                                    element,
                                    element.id
                                  )
                              : undefined
                          }
                        />
                      ) : (
                        <ImageBox
                          color={pos.color}
                          device={pos.device}
                          onClick={
                            canCreateElement
                              ? () =>
                                  openElementEditor(pos.color, pos.device, {
                                    ...defaultValues,
                                    title: meta.title,
                                    link: meta.link,
                                    order: meta.order,
                                    color: pos.color,
                                    device: pos.device,
                                  } as FormValues)
                              : undefined
                          }
                        />
                      )}
                    </Grid>
                  );
                })}
              </Grid>
            </GroupCard>
          );
        })}
      </Stack>
      {/* ---------------------- DRAFT GROUP + MODALS ---------------------- */}
      <Box
        sx={{
          px: { xs: 0, lg: 2.1 },
          mt: 3,
          position: 'relative',
        }}
      >
        <Form methods={methods}>
          {draft && (
            <>
              <LoadingSection show={isProcessing} />
              <GroupCard
                link={draft.link}
                title={draft.title}
                onDelete={() => {
                  methods.reset(defaultValues);
                  dispatch({ type: 'reset' });
                }}
                onEdit={() => dispatch({ type: 'editDraft' })}
              >
                <Grid container spacing={2}>
                  {BANNER_GROUP_POSITIONS.map((pos) => (
                    <Grid key={`${pos.color}_${pos.device}`} size={{ xs: 12, md: 6 }}>
                      <ImageBox
                        color={pos.color}
                        device={pos.device}
                        onClick={() =>
                          openElementEditor(pos.color, pos.device, {
                            ...defaultValues,
                            title: draft.title ?? '',
                            link: draft.link ?? '',
                            order: draft.order,
                            color: pos.color,
                            device: pos.device,
                          } as FormValues)
                        }
                      />
                    </Grid>
                  ))}
                </Grid>
              </GroupCard>
            </>
          )}

          <CreateGroupModal
            itemsCount={groups.length + 1}
            open={editor.mode === 'creating-group' || editor.mode === 'editing-group'}
            initialValues={(() => {
              const d =
                editor.mode === 'editing-group'
                  ? editor.draft
                  : editor.mode === 'creating-group'
                    ? editor.draft
                    : undefined;
              return d ? { title: d.title ?? '', link: d.link ?? '', order: d.order } : null;
            })()}
            onClose={() => dispatch({ type: 'closeGroupModal' })}
            onSubmit={onSubmitGroupMeta}
          />

          <CreateElementModal
            open={elementModalOpen}
            onClose={() => dispatch({ type: 'closeElementModal' })}
            onSubmit={onSubmitElement}
          />
        </Form>
      </Box>
    </>
  );
};

export default Banner;
