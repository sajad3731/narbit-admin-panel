import type {
  BodyUpdateUiElementApiV1AdminUiElementsUiElementUuidPut,
  ColorType,
  DeviceType,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateElementInput {
  id: string;
  order?: number | string | null;
  device?: DeviceType | null;
  color?: ColorType | null;
  isActive?: boolean | null;
  title?: string | null;
  alt?: string | null;
  link?: string | null;
  file?: Blob | null;
}

export const mapUpdateElementInput = (
  input: MappedUpdateElementInput
): BodyUpdateUiElementApiV1AdminUiElementsUiElementUuidPut & {
  id: string;
} => ({
  id: input.id,
  order: typeof input.order === 'string' ? Number(input.order) : input.order,
  device_type: input.device,
  color_type: input.color,
  is_active: input.isActive,
  title: input.title,
  alt_text: input.alt,
  link: input.link,
  file: input.file,
});
