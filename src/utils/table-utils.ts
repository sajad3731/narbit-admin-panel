import type { SortDirection } from '@mui/material';
import type { EnhancedSortOrder } from 'src/types/table.types';

import { SortOrderType } from 'src/api/generated/api';

export function sortOrderCorrection(order: null, toLowerCase?: boolean): null;

export function sortOrderCorrection(order: undefined, toLowerCase?: boolean): undefined;

export function sortOrderCorrection(
  order: SortDirection | 'asc' | 'desc' | SortOrderType,
  toLowerCase: true
): SortOrderType;

export function sortOrderCorrection(
  order: SortDirection | 'asc' | 'desc' | SortOrderType,
  toLowerCase?: false
): EnhancedSortOrder;

export function sortOrderCorrection(
  order: SortDirection | 'asc' | 'desc' | SortOrderType | null | undefined,
  toLowerCase?: boolean
): EnhancedSortOrder | SortOrderType | null | undefined {
  if (order === null) return null;
  if (order === undefined) return undefined;

  // اگر already SortOrderType باشد
  if (order === SortOrderType.ascending || order === SortOrderType.descending) {
    // اگر toLowerCase true باشد، همانی را برمی‌گردانیم
    if (toLowerCase) return order;
    // اگر نه، آن را به EnhancedSortOrder مپ می‌کنیم
    return order === SortOrderType.ascending ? 'ASCENDING' : 'DESCENDING';
  }

  if (order === 'asc') {
    const upper: EnhancedSortOrder = 'ASCENDING';
    return toLowerCase ? SortOrderType.ascending : upper;
  }

  if (order === 'desc') {
    const upper: EnhancedSortOrder = 'DESCENDING';
    return toLowerCase ? SortOrderType.descending : upper;
  }

  throw new Error(
    `Invalid sort order: ${order}. Sort order must be of type "SortDirection" (= 'asc' | 'desc') or "SortOrderType". (sortOrderCorrection)`
  );
}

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

// overloadها
export function convertStatusToBoolean(status: 'ACTIVE' | 'INACTIVE'): boolean;
export function convertStatusToBoolean(status: null | undefined): null;

export function convertStatusToBoolean(status?: 'ACTIVE' | 'INACTIVE' | null): boolean | null {
  if (status == null) return null;
  return status === 'ACTIVE';
}

// overloadها
export function convertBooleanToStatus(status: boolean): 'ACTIVE' | 'INACTIVE';
export function convertBooleanToStatus(status: null | undefined): null;

export function convertBooleanToStatus(status?: boolean | null): 'ACTIVE' | 'INACTIVE' | null {
  if (status == null) return null;
  return status ? 'ACTIVE' : 'INACTIVE';
}
