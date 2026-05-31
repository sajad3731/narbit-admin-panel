// Banner/use-banner-mutations.ts
import { toast } from 'src/components/snackbar';
import { useCreateElement } from 'src/domains/ui-components/elements/hooks/useCreateElement';
import { useDeleteElement } from 'src/domains/ui-components/elements/hooks/useDeleteElement';
import { useMutationQueue } from 'src/domains/ui-components/elements/hooks/useMutationQueue';
import { useUpdateElement } from 'src/domains/ui-components/elements/hooks/useUpdateElement';
import { useToggleComponent } from 'src/domains/ui-components/hooks/useToggleCpomponent';
import { useTranslate } from 'src/locales';
import type { FormValues } from '../schema';

// only the group-level meta fields, named explicitly instead of cherry-picked inline
type GroupMeta = Pick<FormValues, 'order' | 'link' | 'title'>;

export const useBannerMutations = (componentId?: string, onComplete?: () => void) => {
  const { t } = useTranslate('common');
  const { enqueue, isProcessing } = useMutationQueue();
  const { mutateAsync: createElement } = useCreateElement();
  const { mutateAsync: updateElement } = useUpdateElement();
  const { mutateAsync: deleteElement } = useDeleteElement();
  const { mutateAsync: toggleComponent } = useToggleComponent();

  const onError = () => toast.error(t('banner-save-error'));

  const toggleComponentActive = (isActive: boolean) => {
    if (!componentId) return;
    enqueue({
      id: 'toggle-component',
      execute: () => toggleComponent({ id: componentId, isActive }),
      onError,
    });
  };

  const saveElement = (values: FormValues, editingId: string | null) => {
    const isEdit = !!editingId;
    enqueue<unknown>({
      id: isEdit ? `update-element-${editingId}` : `create-element-${componentId}`,
      execute: () =>
        isEdit
          ? updateElement({ id: editingId, ...values })
          : createElement({ id: componentId, ...values }),
      onSuccess: onComplete,
      onError,
    });
  };

  const updateGroupMeta = (elementIds: string[], meta: GroupMeta) => {
    elementIds.forEach((elementId, index) => {
      const isLast = index === elementIds.length - 1;
      enqueue({
        id: `update-element-${elementId}`,
        execute: () => updateElement({ id: elementId, ...meta }),
        onSuccess: isLast ? onComplete : undefined,
        onError,
      });
    });
  };

  const setGroupActive = (elementIds: string[], isActive: boolean) =>
    elementIds.forEach((elementId) =>
      enqueue({
        id: `toggle-element-${elementId}`,
        execute: () => updateElement({ id: elementId, isActive }),
        onError,
      })
    );

  const deleteGroup = (elementIds: string[]) =>
    elementIds.forEach((elementId) =>
      enqueue({
        id: `delete-element-${elementId}`,
        execute: () => deleteElement(elementId),
        onError,
      })
    );

  return {
    isProcessing,
    toggleComponentActive,
    saveElement,
    updateGroupMeta,
    setGroupActive,
    deleteGroup,
  };
};
