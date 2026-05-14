import type { ColorType, DeviceType, UIElementOutputDTOV1 } from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedSearchUiElements {
  id: string;
  componentId: string;
  title: string | null;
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

export const mapListOfElements = (element: UIElementOutputDTOV1): MappedSearchUiElements => ({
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

// ----------------------------------------------------------------------------- //

type GroupedElement = {
  title: string | null;
  link?: string | null;
  order: number;
  items: MappedSearchUiElements[];
};

export const elementsGrouper = (elements: MappedSearchUiElements[]): GroupedElement[] => {
  const grouped = new Map<string, MappedSearchUiElements[]>();

  elements.forEach((item) => {
    const key = `${item.link ?? 'null'}_${item.title ?? 'null'}_${item.order}`;

    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(item);
  });

  // فقط گروه‌های چهارتایی
  const validGroups = Array.from(grouped.entries()).filter(([_, group]) => group.length === 4);

  return validGroups.map(([key, items]) => {
    // مرتب‌سازی items به ترتیب دلخواه
    const sortedItems = items.sort((a, b) => {
      const order = [
        { color: 'DARK', device: 'DESKTOP' },
        { color: 'LIGHT', device: 'DESKTOP' },
        { color: 'DARK', device: 'MOBILE' },
        { color: 'LIGHT', device: 'MOBILE' },
      ];

      const indexA = order.findIndex((o) => o.color === a.color && o.device === a.device);
      const indexB = order.findIndex((o) => o.color === b.color && o.device === b.device);

      return indexA - indexB;
    });

    // استخراج کلیدهای مشترک از اولین آیتم
    const first = sortedItems[0];

    return {
      title: first.title,
      ...(first.link !== null && { link: first.link }),
      order: first.order,
      items: sortedItems,
    };
  });
};
