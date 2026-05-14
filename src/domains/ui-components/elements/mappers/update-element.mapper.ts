import type { BodyUpdateUiElementApiV1AdminUiElementsUiElementUuidPut } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateElementInput {
  id: string;
  order: number;
  deviceType: string;
  isActive: boolean;
  content?: string | null;
  link?: string | null;
  file?: Blob | null;
}

export const mapUpdateElementInput = (
  input: MappedUpdateElementInput
): BodyUpdateUiElementApiV1AdminUiElementsUiElementUuidPut & {
  id: string;
} => ({
  id: input.id,
  element_order: input.order,
  device_type: input.deviceType,
  is_active: input.isActive,
  content: input.content,
  navigate_link: input.link,
  file: input.file,
});
