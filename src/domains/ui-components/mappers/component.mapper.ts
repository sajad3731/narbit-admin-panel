import type { UIComponentType, UIComponentConfigOutputDTOV1 } from 'src/api/generated/api';

export interface MappedUiComponent {
  id: string;
  type: UIComponentType;
  priority: number;
  isActive: boolean;
  isArchived: boolean;
  originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapUiComponent = (component: UIComponentConfigOutputDTOV1): MappedUiComponent => ({
  id: component.ui_component_config_uuid,
  type: component.ui_component_type,
  priority: component.priority,
  isActive: component.is_active,
  isArchived: component.is_archived,
  originId: component.origin_uuid,
  createdAt: component.created_at,
  updatedAt: component.updated_at,
  createdByAdmin: component.created_by_admin,
  updatedByAdmin: component.updated_by_admin,
});
