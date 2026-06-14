import type { EditorVariable } from 'src/components/editor';
import type { MappedTemplateVariable } from 'src/domains/notification-configs/mappers/notification-configs.mapper';

import { useMemo } from 'react';

// ----------------------------------------------------------------------

/**
 * Adapts the per-config template variables into the shape the Editor expects.
 * `name` is the backend token (emitted as `{{name}}`); `description` is the
 * human label shown in the picker.
 */
export function useEditorVariables(variables: MappedTemplateVariable[] = []): EditorVariable[] {
  return useMemo(
    () => variables.map((variable) => ({ key: variable.name, label: variable.description })),
    [variables]
  );
}
