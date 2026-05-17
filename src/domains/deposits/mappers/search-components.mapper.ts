import type {
  UIComponentType,
  UIComponentConfigOutputDTOV1,
  SearchFiatDepositsApiV1AdminFiatDepositsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedSearchDepositsInput {
  page?: number;
  rowsPerPage?: number;
  uiComponentType: string | null;
  isActive: 'enable' | 'disable' | 'all';
  // TODO: need to change "isActive" key type from "enable, disable, all" to boolean
  // isActive?: boolean | null;
  includeArchived?: boolean;
}

export const mapSearchDepositsInput = (
  input: MappedSearchDepositsInput
): SearchFiatDepositsApiV1AdminFiatDepositsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  ui_component_type: input.uiComponentType,
  is_active: input.isActive === 'enable' ? true : input.isActive === 'disable' ? false : null,
  include_archived: input.includeArchived,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchDeposits {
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

export const mapSearchDeposits = (
  component: UIComponentConfigOutputDTOV1
): MappedSearchDeposits => ({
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
