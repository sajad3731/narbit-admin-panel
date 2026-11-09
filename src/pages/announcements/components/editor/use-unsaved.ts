import type { AnnouncementFormValues } from '../../schema';
import type { AnnouncementDetailDTO } from '@/domains/announcements/api/types';

import { useMemo } from 'react';
import { useWatch, useFormContext } from 'react-hook-form';

import { hasUnsavedRule, hasUnsavedChanges } from '../../form-mapper';

// ----------------------------------------------------------------------
// "Unsaved" means: saving would change the stored announcement. Compared in
// request shape, so UI-only state (sample paths, rule node ids) never counts.
// Each hook subscribes only where it is used, so typing in one field does not
// re-render the whole editor.

export const useHasUnsavedChanges = (detail: AnnouncementDetailDTO | undefined) => {
  const { control } = useFormContext<AnnouncementFormValues>();
  const values = useWatch({ control }) as AnnouncementFormValues;
  return useMemo(() => hasUnsavedChanges(values, detail), [values, detail]);
};

export const useHasUnsavedRule = (detail: AnnouncementDetailDTO | undefined) => {
  const { control, getValues } = useFormContext<AnnouncementFormValues>();
  const [audienceType, rule] = useWatch({ control, name: ['audience_type', 'audience_rule'] });
  return useMemo(
    () =>
      hasUnsavedRule({ ...getValues(), audience_type: audienceType, audience_rule: rule }, detail),
    [audienceType, rule, detail, getValues]
  );
};
