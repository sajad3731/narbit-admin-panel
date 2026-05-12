import type { SortDirection } from '@mui/material';
import type { SortOrderType } from 'src/api/generated/api';
import type { EnhancedSortOrder } from 'src/types/table.types';

/**
 * مقادیر 'asc' و 'desc' رو به مقادیر قابل قبول برای بک‌اند (= 'ASCENDING' و 'DESCENDING') تبدیل می‌کنه
 *
 * sortOrderCorrection('asc' | 'desc') => 'ASCENDING' | 'DESCENDING'
 *
 * Default value = ""
 */
export const sortOrderCorrection = (
  order: SortDirection | 'asc' | 'desc' | undefined | string | null,
  toLowerCase?: boolean
): EnhancedSortOrder | SortOrderType | string => {
  if (!order) return '';

  if (order === 'asc') {
    return toLowerCase ? 'ASCENDING'.toLowerCase() : 'ASCENDING';
  } else if (order === 'desc') {
    return toLowerCase ? 'DESCENDING'.toLowerCase() : 'DESCENDING';
  } else {
    throw new Error(
      `Invalid sort order: ${order}. Sort order most be of type "SortDirection" (= 'asc' | 'desc'). (sortOrderEnhancer)`
    );
  }
};

/**
 * شماره صفحه زیرو بیس رو به علاوه یک می‌کنه برای ارسال به سمت بک‌اند
 *
 * tablePageCorrection(pageNumber) => pageNumber + 1
 *
 * Default value = 1
 */
export const tablePageCorrection = (page: number | null | undefined): number => {
  if (!page) {
    return 1;
  }

  return page + 1;
};

export const convertStatusToBoolean = (status: 'ACTIVE' | 'INACTIVE'): boolean =>
  status === 'ACTIVE';

export const convertBooleanToStatus = (status: boolean): 'ACTIVE' | 'INACTIVE' =>
  status ? 'ACTIVE' : 'INACTIVE';
