import type {
  DeviceType,
  UIElementOutputDTOV1,
  BodyCreateUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateElementInput {
  id: string;
  order: number;
  deviceType: string;
  color: string;
  isActive?: boolean;
  content?: string | null;
  link?: string | null;
  file?: Blob | null;
}

export const mapCreateElementInput = (
  input: MappedCreateElementInput
): BodyCreateUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost & {
  id: string;
} => ({
  id: input.id,
  element_order: input.order,
  device_type: input.deviceType,
  color_type: input.color,
  is_active: input.isActive,
  content: input.content,
  navigate_link: input.link,
  file: input.file,
});

// ================================================================= //

export interface MappedCreateElement {
  id: string;
  componentId: string;
  content: string | null;
  filePath: string | null;
  link: string | null;
  order: number;
  deviceType: DeviceType;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
  fileUrl: string | null;
}

export const mapCreateElement = (element: UIElementOutputDTOV1): MappedCreateElement => ({
  id: element.ui_element_uuid,
  componentId: element.ui_component_config_uuid,
  content: element.content,
  filePath: element.file_path,
  link: element.navigate_link,
  order: element.element_order,
  deviceType: element.device_type,
  isActive: element.is_active,
  isDeleted: element.is_deleted,
  createdAt: element.created_at,
  updatedAt: element.updated_at,
  createdByAdmin: element.created_by_admin,
  updatedByAdmin: element.updated_by_admin,
  fileUrl: element.file_url,
});
