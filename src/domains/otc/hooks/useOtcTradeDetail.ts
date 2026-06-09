import type { UseQueryOptions } from '@tanstack/react-query';
import type {
  OTCTradeOutputDTOV1,
  GetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGetQueryError,
} from 'src/api/generated/api';

import { useGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGet } from 'src/api/generated/api';

import { mapOtcTradeDetail, type MappedOtcTradeDetail } from '../mappers/otc-trade-detail.mapper';

type DetailQueryOptions = Partial<
  UseQueryOptions<
    OTCTradeOutputDTOV1,
    GetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGetQueryError,
    MappedOtcTradeDetail
  >
>;

/**
 * Thin wrapper around the generated get-trade hook. Accepts a nullable uuid,
 * gates the request on it, and maps the response to `MappedOtcTradeDetail`.
 */
export const useOtcTradeDetail = (
  otcTradeUuid: string | null,
  options?: { query?: DetailQueryOptions }
) =>
  useGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGet<MappedOtcTradeDetail>(otcTradeUuid ?? '', {
    query: {
      enabled: !!otcTradeUuid,
      queryKey: ['otc-trades', 'trade', otcTradeUuid],
      ...options?.query,
      select: (data: OTCTradeOutputDTOV1) => mapOtcTradeDetail(data),
    },
  });
