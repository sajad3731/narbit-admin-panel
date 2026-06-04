import type { SortDirection } from '@mui/material/TableCell';
import type {
  AppConfigOutputDTOV1,
  CommonSortColumnsType,
  SearchAppConfigsApiV1AdminAppConfigsGetParams,
} from 'src/api/generated/api';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table';

// ----------------------------------------------------------------------------- //

// const searchAppConfigsSortMapper: Partial<
//   Record<keyof MappedSearchAppConfigs, CommonSortColumnsType>
// > = {
//   createdAt: 'created_at',
//   updatedAt: 'updated_at',
// };

// ----------------------------------------------------------------------------- //

export interface MappedSearchAppConfigsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: CommonSortColumnsType;
  order?: SortDirection;
}

export const mapSearchAppConfigsInput = (
  input: MappedSearchAppConfigsInput
): SearchAppConfigsApiV1AdminAppConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
});

// ----------------------------------------------------------------------------- //

export type MappedSearchAppConfigs = ReturnType<typeof mapSearchAppConfigs>;

export const mapSearchAppConfigs = (config: AppConfigOutputDTOV1) => config;
