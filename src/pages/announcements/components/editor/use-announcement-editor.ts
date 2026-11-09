import type { FieldErrors } from 'react-hook-form';
import type { AnnouncementFormValues } from '../../schema';
import type { ApiFieldError } from '@/domains/announcements/utils/api-errors';
import type { AnnouncementDetailDTO } from '@/domains/announcements/api/types';

import { toast } from 'sonner';
import { isEqual } from 'es-toolkit';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState, useEffect, useCallback } from 'react';

import { paths } from '@/routes/paths';
import { useRouter } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { isRulePath, toFormPath } from '@/domains/announcements/utils/api-errors';
import { resolveRulePath } from '@/domains/announcements/utils/rule-tree';
import { isAudienceResolving } from '@/domains/announcements/hooks/useAnnouncement';
import { announcementKeys } from '@/domains/announcements/hooks/internal-invalidations';
import { useAnnouncementCatalog } from '@/domains/announcements/hooks/useAnnouncementCatalog';
import { useAnnouncementRuleCatalog } from '@/domains/announcements/hooks/useAnnouncementRuleCatalog';
import {
  useCreateAnnouncement,
  useUpdateAnnouncement,
  usePublishAnnouncement,
  useDeactivateAnnouncement,
} from '@/domains/announcements/hooks/useAnnouncementMutations';

import { getAnnouncementSchema, announcementDefaultValues } from '../../schema';
import {
  toWriteDTO,
  savedWriteDTO,
  saveAnnouncement,
  hasUnsavedChanges,
  detailToFormValues,
} from '../../form-mapper';

// ----------------------------------------------------------------------

/**
 * Owns the editor form and everything that talks to the server about it:
 * save with optimistic locking, the 409 path, 422 placement, publish /
 * deactivate, and keeping the form in step with a detail that the audience
 * poll or another admin may change underneath it.
 */
export const useAnnouncementEditor = (
  detail: AnnouncementDetailDTO | undefined,
  refetchDetail?: () => Promise<{ data?: AnnouncementDetailDTO }>
) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();
  const queryClient = useQueryClient();

  const catalog = useAnnouncementCatalog();
  const ruleCatalog = useAnnouncementRuleCatalog();

  // The resolver reads the catalog through a ref: it arrives after the form is
  // created, and the rule tree is only checkable once it has.
  const ruleCatalogRef = useRef(ruleCatalog.data);
  ruleCatalogRef.current = ruleCatalog.data;

  const methods = useForm<AnnouncementFormValues>({
    resolver: (values, context, options) =>
      zodResolver(getAnnouncementSchema(t, { ruleCatalog: ruleCatalogRef.current }) as any)(
        values,
        context,
        options as any
      ) as any,
    defaultValues: detail ? detailToFormValues(detail) : announcementDefaultValues,
  });
  const { getValues, reset, setError, setValue } = methods;

  // ---- server state the form was last aligned with
  const baselineRef = useRef<AnnouncementDetailDTO | undefined>(detail);
  const [conflict, setConflict] = useState(false);

  const adopt = useCallback(
    (next: AnnouncementDetailDTO, resetForm: boolean) => {
      baselineRef.current = next;
      if (resetForm) reset(detailToFormValues(next, getValues()));
    },
    [reset, getValues]
  );

  // A fresher detail arrived (audience poll, refocus, our own save, another admin).
  useEffect(() => {
    const baseline = baselineRef.current;
    if (!detail || !baseline) {
      if (detail) adopt(detail, true);
      return;
    }
    if (detail.version === baseline.version) {
      baselineRef.current = detail;
      return;
    }
    const incoming = savedWriteDTO(detail);
    // Only server-managed columns moved (audience snapshot, status): take the
    // new version, keep whatever the admin is typing.
    if (isEqual(incoming, savedWriteDTO(baseline))) {
      adopt(detail, false);
      return;
    }
    // It is what the form already holds — our own save coming back.
    if (isEqual(incoming, toWriteDTO(getValues()))) {
      adopt(detail, true);
      return;
    }
    // Someone else edited. With nothing unsaved here, just follow them.
    if (!hasUnsavedChanges(getValues(), baseline)) {
      adopt(detail, true);
      toast.info(tMessages('announcement.reloaded-external'));
      return;
    }
    // Otherwise keep the old version so the next save fails loudly with 409.
    setConflict(true);
  }, [detail, adopt, getValues, tMessages]);

  // Default the variant to the catalog's first one on a new announcement.
  useEffect(() => {
    const first = catalog.data?.variant_types[0];
    if (!detail && first && !getValues('variant_type')) setValue('variant_type', first);
  }, [catalog.data, detail, getValues, setValue]);

  // When a resolution run ends, the users list and the run history are new.
  const wasResolving = useRef(false);
  useEffect(() => {
    const resolving = !!detail && isAudienceResolving(detail);
    if (wasResolving.current && !resolving && detail) {
      queryClient.invalidateQueries({
        queryKey: announcementKeys.audience(detail.announcement_uuid),
      });
      queryClient.invalidateQueries({ queryKey: announcementKeys.runs(detail.announcement_uuid) });
      queryClient.invalidateQueries({ queryKey: announcementKeys.all });
    }
    wasResolving.current = resolving;
  }, [detail, queryClient]);

  // ---- rule-builder errors
  const [showRuleErrors, setShowRuleErrors] = useState(false);
  const [ruleServerMessages, setRuleServerMessages] = useState(new Map<string, string>());

  const placeRuleErrors = useCallback(
    (errors: ApiFieldError[]) => {
      const rule = getValues('audience_rule');
      if (!rule) return;
      const map = new Map<string, string>();
      errors.forEach(({ path, message }) => {
        const { nodeId } = resolveRulePath(rule, path);
        map.set(nodeId, message || t('announcement.rule-issue.server'));
      });
      setRuleServerMessages(map);
    },
    [getValues, t]
  );

  const clearRuleServerErrors = useCallback(() => {
    setRuleServerMessages((prev) => (prev.size ? new Map() : prev));
  }, []);

  // ---- save
  const create = useCreateAnnouncement();
  const update = useUpdateAnnouncement();

  const onSubmit = methods.handleSubmit(
    async (values) => {
      const target = detail
        ? { id: detail.announcement_uuid, version: baselineRef.current?.version ?? detail.version }
        : null;
      const outcome = await saveAnnouncement(values, target, {
        create: create.mutateAsync,
        update: update.mutateAsync,
      });

      switch (outcome.kind) {
        case 'saved':
          clearRuleServerErrors();
          setShowRuleErrors(false);
          toast.success(tMessages(detail ? 'announcement.updated' : 'announcement.created'));
          if (detail) adopt(outcome.detail, true);
          else push(paths.announcements.edit.replace(':id', outcome.detail.announcement_uuid));
          break;
        case 'conflict':
          setConflict(true);
          break;
        case 'invalid': {
          const rule = outcome.fieldErrors.filter((e) => isRulePath(e.path));
          if (rule.length) placeRuleErrors(rule);
          outcome.fieldErrors
            .filter((e) => !isRulePath(e.path))
            .forEach((e, index) =>
              setError(
                toFormPath(e.path) as never,
                { message: e.message },
                { shouldFocus: index === 0 }
              )
            );
          break;
        }
        default:
          // The interceptor already toasted it.
          break;
      }
    },
    (errors: FieldErrors<AnnouncementFormValues>) => {
      if (errors.audience_rule) setShowRuleErrors(true);
    }
  );

  const reloadFromServer = useCallback(async () => {
    const result = await refetchDetail?.();
    if (result?.data) adopt(result.data, true);
    setConflict(false);
    clearRuleServerErrors();
  }, [refetchDetail, adopt, clearRuleServerErrors]);

  // ---- status changes
  const publish = usePublishAnnouncement();
  const deactivate = useDeactivateAnnouncement();

  const runStatus = useCallback(
    async (kind: 'publish' | 'deactivate') => {
      if (!detail) return;
      try {
        const mutation = kind === 'publish' ? publish : deactivate;
        await mutation.mutateAsync({ id: detail.announcement_uuid });
        toast.success(tMessages(`announcement.${kind}-done`));
      } catch {
        // interceptor toasts
      }
    },
    [detail, publish, deactivate, tMessages]
  );

  return {
    t,
    methods,
    catalog: catalog.data,
    ruleCatalog: ruleCatalog.data,
    ruleCatalogLoading: ruleCatalog.isLoading,
    onSubmit,
    saving: create.isPending || update.isPending,
    conflict,
    reloadFromServer,
    dismissConflict: () => setConflict(false),
    showRuleErrors,
    setShowRuleErrors,
    ruleServerMessages,
    placeRuleErrors,
    clearRuleServerErrors,
    runStatus,
    statusPending: publish.isPending || deactivate.isPending,
  };
};
