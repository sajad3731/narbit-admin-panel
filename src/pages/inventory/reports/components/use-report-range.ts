import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from '@/locales';
import { toApiDateTime } from '@/utils/date';

import { getReportRangeSchema, reportRangeDefaults } from '../schema';
import type { ReportRangeFormValues } from '../schema';

/**
 * One report tab's date range: the form the pickers bind to, plus the ISO
 * strings its query takes. An incomplete range yields `''`, which is what both
 * report hooks check before firing.
 */
export function useReportRange(daysBack: number) {
  const { t } = useTranslate('common');

  const formSchema = useMemo(() => getReportRangeSchema(t), [t]);
  // Resolved once, at mount — re-running it would fight whatever the user picked.
  const defaultValues = useMemo(() => reportRangeDefaults(daysBack), [daysBack]);

  const methods = useForm<ReportRangeFormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues,
    mode: 'onBlur',
  });

  const [from, to] = useWatch({ control: methods.control, name: ['from', 'to'] });

  // The period bounds are exact instants (both pickers ask for a time), so the
  // values go out as they were picked. An incomplete range yields `''`.
  return { methods, from: toApiDateTime(from) ?? '', to: toApiDateTime(to) ?? '' };
}
