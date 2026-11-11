import type {
  CardServiceSearchCardServiceQueueParams,
  CardServiceSearchGiftCardDiscountCodeAudienceParams,
  CardServiceSearchGiftCardDiscountCodesParams,
  CreateGiftCardDiscountCodeRestInputDTOV1,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType as CatalogueStatus,
  UpdateGiftCardDiscountCodeRestInputDTOV1,
} from '@/api/generated/api';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  cardServiceDeleteGiftCardDiscountCode,
  cardServiceGetGiftCardDiscountCode,
  cardServiceRemoveGiftCardDiscountCodeAudienceMember,
  cardServiceSearchCardServiceQueue,
  cardServiceSearchGiftCardBrands,
  cardServiceSearchGiftCardDiscountCodeAudience,
  cardServiceSearchGiftCardDiscountCodes,
  cardServiceSearchGiftCardProducts,
  cardServiceSetGiftCardDiscountCodeStatus,
} from '@/api/generated/api';
import { useTranslate } from '@/locales';

import { appendDiscountAudience, createDiscountCode, updateDiscountCode } from '../api/endpoints';
import { MAX_PAGE_SIZE } from '../constants';
import { getMessage, getStatus } from '../utils/api-errors';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

export const useSearchDiscountCodes = (params: CardServiceSearchGiftCardDiscountCodesParams) =>
  useQuery({
    queryKey: giftCardKeys.discountCodes(params),
    queryFn: ({ signal }) => cardServiceSearchGiftCardDiscountCodes(params, signal),
    placeholderData: keepPreviousData,
  });

export const useDiscountCode = (id?: string) =>
  useQuery({
    queryKey: giftCardKeys.discountCode(id),
    queryFn: ({ signal }) => cardServiceGetGiftCardDiscountCode(id!, signal),
    enabled: Boolean(id),
  });

export const useDiscountAudience = (
  id: string | undefined,
  params: CardServiceSearchGiftCardDiscountCodeAudienceParams,
  enabled = true
) =>
  useQuery({
    queryKey: giftCardKeys.discountAudience(id, params),
    queryFn: ({ signal }) => cardServiceSearchGiftCardDiscountCodeAudience(id!, params, signal),
    enabled: Boolean(id) && enabled,
    placeholderData: keepPreviousData,
  });

/** The orders that used one code: the queue, narrowed to it. No polling, like a user's history. */
export const useDiscountCodeOrders = (
  id: string | undefined,
  params: CardServiceSearchCardServiceQueueParams
) => {
  const codeParams: CardServiceSearchCardServiceQueueParams = {
    ...params,
    gift_card_discount_code_uuids: id ? [id] : undefined,
  };

  return useQuery({
    queryKey: giftCardKeys.discountOrders(id, codeParams),
    queryFn: ({ signal }) => cardServiceSearchCardServiceQueue(codeParams, signal),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
};

// ----------------------------------------------------------------------
// Option lists of the form and the filters.

/** Guards the loops below against a `total_count` that never ends. */
const MAX_OPTION_PAGES = 20;
const OPTIONS_STALE_MS = 5 * 60 * 1000;

/** Walks a search to its last page: the option lists must not stop at the first 100 rows. */
const fetchAllPages = async <T>(
  fetchPage: (page: number) => Promise<{ items: T[]; total_count: number }>
) => {
  const all: T[] = [];
  for (let page = 1; page <= MAX_OPTION_PAGES; page += 1) {
    const { items, total_count } = await fetchPage(page);
    all.push(...items);
    if (!items.length || all.length >= total_count) break;
  }
  return all;
};

/**
 * The catalogue has no country table: its countries are the ones its regions are sold
 * in, so a code can only be narrowed to a region that exists.
 */
export const useCatalogueCountries = (enabled = true) =>
  useQuery({
    queryKey: giftCardKeys.countries,
    queryFn: async ({ signal }) => {
      const products = await fetchAllPages((page) =>
        cardServiceSearchGiftCardProducts(
          { page, page_size: MAX_PAGE_SIZE, include_archived: false },
          signal
        )
      );
      return [...new Set(products.map((product) => product.country_code.toUpperCase()))].sort();
    },
    enabled,
    staleTime: OPTIONS_STALE_MS,
  });

/** Live, switched-on platforms: the only ones the API accepts on a code. */
export const useActiveBrandOptions = (enabled = true) =>
  useQuery({
    queryKey: giftCardKeys.brandOptions,
    queryFn: ({ signal }) =>
      fetchAllPages((page) =>
        cardServiceSearchGiftCardBrands(
          { page, page_size: MAX_PAGE_SIZE, include_archived: false, status_types: ['ACTIVE'] },
          signal
        )
      ),
    enabled,
    staleTime: OPTIONS_STALE_MS,
  });

// ----------------------------------------------------------------------

/**
 * A write changes the list, the code's own page and its counters, so all of them
 * refetch. A 404 means the code went away meanwhile; the interceptor never toasts one.
 */
const useDiscountMutation = <TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>
) => {
  const queryClient = useQueryClient();
  const { t } = useTranslate('messages');

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: giftCardKeys.discounts }),
    onError: (error) => {
      if (getStatus(error) === 404) toast.error(getMessage(error) ?? t('errors.default'));
    },
  });
};

export const useCreateDiscountCode = () =>
  useDiscountMutation((data: CreateGiftCardDiscountCodeRestInputDTOV1) => createDiscountCode(data));

export const useUpdateDiscountCode = () =>
  useDiscountMutation(
    ({ id, data }: { id: string; data: UpdateGiftCardDiscountCodeRestInputDTOV1 }) =>
      updateDiscountCode(id, data)
  );

export const useSetDiscountCodeStatus = () =>
  useDiscountMutation(({ id, status_type }: { id: string; status_type: CatalogueStatus }) =>
    cardServiceSetGiftCardDiscountCodeStatus(id, { status_type })
  );

export const useDeleteDiscountCode = () =>
  useDiscountMutation((id: string) => cardServiceDeleteGiftCardDiscountCode(id));

export const useAppendDiscountAudience = (id: string) =>
  useDiscountMutation((file: File) => appendDiscountAudience(id, file));

export const useRemoveDiscountAudienceMember = (id: string) =>
  useDiscountMutation((userId: string) =>
    cardServiceRemoveGiftCardDiscountCodeAudienceMember(id, userId)
  );
