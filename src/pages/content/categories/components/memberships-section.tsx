import type { DragEndEvent } from '@dnd-kit/core';
import type { FC } from 'react';
import type { MappedCategoryMembership } from '@/domains/content/categories/memberships/mappers/search-membership.mapper';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { zodResolver } from '@hookform/resolvers/zod';
import { CirclePlus, GripVertical, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import { CurrencyType } from '@/api/generated/api';
import { useCreateMembership } from '@/domains/content/categories/memberships/hooks/useCreateMembership';
import { useDeleteMembership } from '@/domains/content/categories/memberships/hooks/useDeleteMembership';
import { useReorderMemberships } from '@/domains/content/categories/memberships/hooks/useReorderMemberships';
import { useRestoreMembership } from '@/domains/content/categories/memberships/hooks/useRestoreMembership';
import { useSearchMemberships } from '@/domains/content/categories/memberships/hooks/useSearchMemberships';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import { Field, Form } from '@/components/hook-form';
import { TChip } from '@/components/translated-chip';

import { ContentFlagChip } from '@/constants/chips';

import {
  getMembershipSchema,
  membershipDefaultValues,
  type MembershipFormValues,
} from '@/pages/content/categories/schema';
import { ConfirmDialog } from '@/components/confirm-dialog';

// ----------------------------------------------------------------------

interface SortableMembershipRowProps {
  membership: MappedCategoryMembership;
  onDelete: () => void;
  onRestore: () => void;
}

const SortableMembershipRow: FC<SortableMembershipRowProps> = ({
  membership,
  onDelete,
  onRestore,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: membership.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Stack
      ref={setNodeRef}
      style={style}
      direction="row"
      spacing={1}
      sx={{
        alignItems: 'center',
        p: 1.5,
        bgcolor: membership.isDeleted ? 'action.disabledBackground' : 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
      }}
    >
      <IconButton size="small" {...attributes} {...listeners} sx={{ cursor: 'grab' }}>
        <GripVertical size={16} />
      </IconButton>
      <Typography variant="body2" sx={{ flex: 1 }}>
        {membership.currencyType}
      </Typography>
      {membership.isDeleted && <TChip {...ContentFlagChip.deleted} size="small" />}
      <Typography
        variant="caption"
        sx={{
          color: 'text.secondary',
        }}
      >
        #{membership.displayOrder}
      </Typography>
      {membership.isDeleted ? (
        <Can
          perm={
            PERM.restoreCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsMembershipUuidRestorePost
          }
        >
          <IconButton size="small" onClick={onRestore}>
            <RotateCcw size={16} />
          </IconButton>
        </Can>
      ) : (
        <Can
          perm={
            PERM.softDeleteCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsMembershipUuidDelete
          }
        >
          <IconButton size="small" color="error" onClick={onDelete}>
            <Trash2 size={16} />
          </IconButton>
        </Can>
      )}
    </Stack>
  );
};

// ----------------------------------------------------------------------

interface AddMembershipDialogProps {
  open: boolean;
  onClose: () => void;
  categoryId: string;
}

const AddMembershipDialog: FC<AddMembershipDialogProps> = ({ open, onClose, categoryId }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const methods = useForm<MembershipFormValues>({
    resolver: zodResolver(getMembershipSchema(t) as any),
    defaultValues: membershipDefaultValues,
  });

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(membershipDefaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const { mutateAsync, isPending } = useCreateMembership(() => {
    toast.success(tMessages('content.created'));
    methods.reset(membershipDefaultValues);
    onClose();
  });

  const onSubmit = async (values: MembershipFormValues) => {
    try {
      await mutateAsync({
        categoryId,
        currencyType: values.currencyType,
        displayOrder: values.displayOrder,
      });
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{t('content.category.add-member')}</DialogTitle>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack
            spacing={2}
            sx={{
              py: 1,
            }}
          >
            <Field.Select name="currencyType" label={t('content.article.currency-type')}>
              <MenuItem value="" />
              {Object.values(CurrencyType).map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </Field.Select>
            <Field.Text
              name="displayOrder"
              type="number"
              label={t('content.category.display-order')}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" onClick={onClose}>
              {t('cancel')}
            </Button>
            <Button variant="contained" type="submit" loading={isPending}>
              {t('confirm')}
            </Button>
          </Stack>
        </DialogActions>
      </Form>
    </Dialog>
  );
};

// ----------------------------------------------------------------------

interface MembershipsSectionProps {
  categoryId: string;
}

export const MembershipsSection: FC<MembershipsSectionProps> = ({ categoryId }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MappedCategoryMembership | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<MappedCategoryMembership | null>(null);
  const [localList, setLocalList] = useState<MappedCategoryMembership[]>([]);
  const [dirty, setDirty] = useState(false);

  const { can } = useRoles();
  const canReadMemberships = can(
    PERM.searchCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsGet
  );

  // Only fetch memberships when the user can read them — otherwise the backend
  // returns 403 for a role that can edit a category but not its memberships.
  const { data: memberships } = useSearchMemberships(categoryId, {
    query: { enabled: canReadMemberships },
  });
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor));

  useEffect(() => {
    if (memberships) {
      setLocalList([...memberships].sort((a, b) => a.displayOrder - b.displayOrder));
      setDirty(false);
    }
  }, [memberships]);

  const { mutateAsync: deleteAsync, isPending: deleteLoading } = useDeleteMembership(() => {
    toast.success(tMessages('content.deleted'));
    setDeleteTarget(null);
  });

  const { mutateAsync: restoreAsync, isPending: restoreLoading } = useRestoreMembership(() => {
    toast.success(tMessages('content.restored'));
    setRestoreTarget(null);
  });

  const { mutateAsync: reorderAsync, isPending: reorderLoading } = useReorderMemberships(() => {
    toast.success(tMessages('content.reordered'));
    setDirty(false);
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = localList.findIndex((m) => m.id === active.id);
    const newIndex = localList.findIndex((m) => m.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(localList, oldIndex, newIndex).map((m, i) => ({
      ...m,
      displayOrder: i,
    }));
    setLocalList(reordered);
    setDirty(true);
  };

  const handleSaveOrder = async () => {
    try {
      await reorderAsync({
        categoryId,
        items: localList.map((m, i) => ({ id: m.id, displayOrder: i })),
      });
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Typography variant="h6">{t('content.category.memberships')}</Typography>
        <Stack direction="row" spacing={1}>
          {dirty && (
            <Can
              perm={
                PERM.reorderCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsReorderPatch
              }
            >
              <Button variant="contained" onClick={handleSaveOrder} loading={reorderLoading}>
                {t('content.category.save-order')}
              </Button>
            </Can>
          )}
          <Can
            perm={
              PERM.createCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsPost
            }
          >
            <Button
              variant="outlined"
              startIcon={<CirclePlus size={16} />}
              onClick={() => setShowAdd(true)}
            >
              {t('content.category.add-member')}
            </Button>
          </Can>
        </Stack>
      </Stack>
      {localList.length === 0 ? (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
            }}
          >
            {t('content.category.no-members')}
          </Typography>
        </Box>
      ) : (
        <>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              mb: 1,
              display: 'block',
            }}
          >
            {t('content.category.drag-to-reorder')}
          </Typography>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={localList.map((m) => m.id)}
              strategy={verticalListSortingStrategy}
            >
              <Stack spacing={1}>
                {localList.map((m) => (
                  <SortableMembershipRow
                    key={m.id}
                    membership={m}
                    onDelete={() => setDeleteTarget(m)}
                    onRestore={() => setRestoreTarget(m)}
                  />
                ))}
              </Stack>
            </SortableContext>
          </DndContext>
        </>
      )}
      <AddMembershipDialog
        open={showAdd}
        onClose={() => setShowAdd(false)}
        categoryId={categoryId}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('content.delete')}
        content={deleteTarget?.currencyType}
        action={
          <Button
            variant="contained"
            color="error"
            loading={deleteLoading}
            onClick={async () => {
              if (!deleteTarget) return;
              try {
                await deleteAsync({ categoryId, membershipId: deleteTarget.id });
              } catch {
                // interceptor toasts
              }
            }}
          >
            {t('content.delete')}
          </Button>
        }
        onClose={() => setDeleteTarget(null)}
      />
      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title={t('content.restore')}
        content={restoreTarget?.currencyType}
        action={
          <Button
            variant="contained"
            color="primary"
            loading={restoreLoading}
            onClick={async () => {
              if (!restoreTarget) return;
              try {
                await restoreAsync({ categoryId, membershipId: restoreTarget.id });
              } catch {
                // interceptor toasts
              }
            }}
          >
            {t('content.restore')}
          </Button>
        }
        onClose={() => setRestoreTarget(null)}
      />
    </Paper>
  );
};
