import type {
  ColorType,
  DeviceType,
  UIElementOutputDTOV1,
  BodyCreateUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateElementInput {
  id: string;
  title?: string | null;
  alt?: string | null;
  link?: string | null;
  file?: Blob | null;
  order: number | string;
  device: string;
  color: string;
  isActive?: boolean;
}

export const mapCreateElementInput = (
  input: MappedCreateElementInput
): BodyCreateUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost & {
  id: string;
} => ({
  id: input.id,
  title: input.title,
  alt_text: input.alt,
  link: input.link,
  file: input.file,
  order: typeof input.order === 'string' ? Number(input.order) : input.order,
  device_type: input.device,
  color_type: input.color,
  // !By default i set it to be disable, because there is no switch for that in the UI currently
  is_active: input.isActive || false,
});

// ================================================================= //

export interface MappedCreateElement {
  id: string;
  componentId: string;
  title: string;
  alt?: string | null;
  filePath?: string | null;
  link?: string | null;
  order: number;
  device: DeviceType;
  color: ColorType;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin?: string | null;
  updatedByAdmin?: string | null;
  readonly fileUrl: string | null;
}

export const mapCreateElement = (element: UIElementOutputDTOV1): MappedCreateElement => ({
  id: element.ui_element_uuid,
  componentId: element.ui_component_config_uuid,
  title: element.title,
  alt: element.alt_text,
  filePath: element.file_path,
  link: element.link,
  order: element.order,
  device: element.device_type,
  color: element.color_type,
  isActive: element.is_active,
  isDeleted: element.is_deleted,
  createdAt: element.created_at,
  updatedAt: element.updated_at,
  createdByAdmin: element.created_by_admin,
  updatedByAdmin: element.updated_by_admin,
  fileUrl: element.file_url,
});
