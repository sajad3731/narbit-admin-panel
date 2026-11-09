import type { MappedAnnouncementRow } from '@/domains/announcements/mappers/search-announcements.mapper';

import { toast } from 'sonner';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useMemo, useState, useCallback } from 'react';

import { paths } from '@/routes/paths';
import { useRouter } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { useSearchAnnouncements } from '@/domains/announcements/hooks/useSearchAnnouncements';
import {
  useDeleteAnnouncement,
  usePublishAnnouncement,
  useDeactivateAnnouncement,
} from '@/domains/announcements/hooks/useAnnouncementMutations';

import { useTable } from '@/components/table';

import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';

import { getFiltersSchema, filtersDefaultValues, type FiltersFormValues } from './schema';

// ----------------------------------------------------------------------

export type RowCommand = 'publish' | 'deactivate' | 'delete';

/**
 * State for the announcements list: filters, sort, paging, and the one confirm
 * dialog the three row commands share (publish and deactivate change what users
 * see right now, so they are confirmed like delete is).
 */
export const useAnnouncementsPage = () => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { push } = useRouter();
  const table = useTable({ defaultRowsPerPage: 25, defaultOrderBy: 'created_at' });

  const formSchema = useMemo(() => getFiltersSchema(t), [t]);
  const methods = useForm<FiltersFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: filtersDefaultValues,
  });

  const [announcementTypes, statusTypes, createdFrom, createdTo] = useWatch({
    control: methods.control,
    name: ['announcementTypes', 'statusTypes', 'createdFrom', 'createdTo'],
  });

  useResetPageOnChange(table, [announcementTypes, statusTypes, createdFrom, createdTo]);

  const { data, isFetching } = useSearchAnnouncements({
    page: table.page,
    rowsPerPage: table.rowsPerPage,
    orderBy: table.orderBy,
    order: table.order,
    announcementTypes,
    statusTypes,
    createdFrom,
    createdTo,
  });

  // ---- row commands
  const [pending, setPending] = useState<{
    command: RowCommand;
    row: MappedAnnouncementRow;
  } | null>(null);
  const publish = usePublishAnnouncement();
  const deactivate = useDeactivateAnnouncement();
  const remove = useDeleteAnnouncement();

  const confirmPending = useCallback(async () => {
    if (!pending) return;
    const { command, row } = pending;
    const mutation = { publish, deactivate, delete: remove }[command];
    try {
      await mutation.mutateAsync({ id: row.id });
      toast.success(tMessages(`announcement.${command}-done`));
      setPending(null);
    } catch {
      // interceptor toasts
    }
  }, [pending, publish, deactivate, remove, tMessages]);

  return {
    t,
    methods,
    table,
    isFetching,
    rows: data?.rows ?? [],
    total: data?.total_count ?? 0,
    openCreate: useCallback(() => push(paths.announcements.create), [push]),
    openEdit: useCallback(
      (id: string) => push(paths.announcements.edit.replace(':id', id)),
      [push]
    ),
    pending,
    requestCommand: useCallback(
      (command: RowCommand, row: MappedAnnouncementRow) => setPending({ command, row }),
      []
    ),
    closePending: useCallback(() => setPending(null), []),
    confirmPending,
    pendingLoading: publish.isPending || deactivate.isPending || remove.isPending,
  };
};
