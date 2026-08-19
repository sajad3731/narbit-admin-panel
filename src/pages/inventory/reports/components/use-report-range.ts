import dayjs from 'dayjs';
import { useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from '@/locales';

import { getReportRangeSchema, reportRangeDefaults } from '../schema';
import type { ReportRangeFormValues } from '../schema';

/** A picker value is only worth querying with once it is a real date. */
const toIso = (value: ReportRangeFormValues['from']): string =>
  dayjs.isDayjs(value) && value.isValid() ? value.toISOString() : '';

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

  return { methods, from: toIso(from), to: toIso(to) };
}
