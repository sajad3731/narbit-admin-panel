import type { ColorType, DeviceType, UIElementOutputDTOV1 } from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedSearchUiElements {
  id: string;
  componentId: string;
  title: string | null;
  alt?: string | null;
  filePath?: string | null;
  link?: string | null;
  order: number | string;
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

export const mapListOfElements = (element: UIElementOutputDTOV1): MappedSearchUiElements => ({
  id: element.ui_element_uuid,
  componentId: element.ui_component_config_uuid,
  title: element.title,
  alt: element.alt_text,
  filePath: element.file_path,
  link: element.link,
  order: typeof element.order === 'string' ? Number(element.order) : element.order,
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

// ----------------------------------------------------------------------------- //

type GroupedElement = {
  title: string | null;
  link?: string | null;
  order: number | string;
  items: MappedSearchUiElements[];
};

export const BANNER_GROUP_POSITIONS = [
  { color: 'DARK', device: 'DESKTOP' },
  { color: 'LIGHT', device: 'DESKTOP' },
  { color: 'DARK', device: 'MOBILE' },
  { color: 'LIGHT', device: 'MOBILE' },
] as const;

export const elementsGrouper = (elements: MappedSearchUiElements[]): GroupedElement[] => {
  const grouped = new Map<string, MappedSearchUiElements[]>();

  elements.forEach((item) => {
    const key = `${item.link ?? 'null'}_${item.title ?? 'null'}_${item.order}`;

    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(item);
  });

  const allGroups = Array.from(grouped.entries());

  return allGroups
    .map(([key, items]) => {
      // مرتب‌سازی items درون هر گروه بر اساس BANNER_GROUP_POSITIONS
      const sortedItems = items.sort((a, b) => {
        const indexA = BANNER_GROUP_POSITIONS.findIndex(
          (pos) => pos.color === a.color && pos.device === a.device
        );
        const indexB = BANNER_GROUP_POSITIONS.findIndex(
          (pos) => pos.color === b.color && pos.device === b.device
        );
        return indexA - indexB;
      });

      const first = sortedItems[0];

      return {
        title: first.title,
        ...(first.link !== null && { link: first.link }),
        order: first.order,
        items: sortedItems,
      };
    })
    .sort((a, b) => {
      // تبدیل order به عدد برای مقایسه، ولی تایپ رو حفظ می‌کنیم
      const orderA = typeof a.order === 'string' ? Number(a.order) : a.order;
      const orderB = typeof b.order === 'string' ? Number(b.order) : b.order;
      return orderA - orderB;
    });
};
