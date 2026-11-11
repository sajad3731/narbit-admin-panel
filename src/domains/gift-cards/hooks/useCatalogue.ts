import type {
  CardServiceSearchGiftCardBrandsParams,
  CreateGiftCardBrandRestInputDTOV1,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType as CatalogueStatus,
  UpdateGiftCardBrandRestInputDTOV1,
  UpdateGiftCardDenominationRestInputDTOV1,
  UpdateGiftCardProductRestInputDTOV1,
} from '@/api/generated/api';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  cardServiceCreateGiftCardBrand,
  cardServiceCreateGiftCardDenomination,
  cardServiceCreateGiftCardProduct,
  cardServiceDeleteGiftCardBrand,
  cardServiceDeleteGiftCardDenomination,
  cardServiceDeleteGiftCardProduct,
  cardServiceGetGiftCardBrand,
  cardServiceGetGiftCardProduct,
  cardServiceSearchGiftCardBrands,
  cardServiceSearchGiftCardDenominations,
  cardServiceSearchGiftCardProducts,
  cardServiceSetGiftCardBrandStatus,
  cardServiceSetGiftCardDenominationStatus,
  cardServiceSetGiftCardProductStatus,
  cardServiceUpdateGiftCardBrand,
  cardServiceUpdateGiftCardDenomination,
  cardServiceUpdateGiftCardProduct,
  cardServiceUploadGiftCardBrandLogo,
} from '@/api/generated/api';
import { useTranslate } from '@/locales';

import { MAX_PAGE_SIZE } from '../constants';
import { getMessage, getStatus } from '../utils/api-errors';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

/**
 * Sent explicitly: without it the searches also return archived rows, i.e. deleted
 * items and every old version of a re-priced amount.
 */
const LIVE_ROWS_ONLY = { include_archived: false };

export const useSearchBrands = (params: CardServiceSearchGiftCardBrandsParams) =>
  useQuery({
    queryKey: giftCardKeys.brands(params),
    queryFn: ({ signal }) =>
      cardServiceSearchGiftCardBrands({ ...params, ...LIVE_ROWS_ONLY }, signal),
    placeholderData: keepPreviousData,
  });

export const useBrand = (id?: string) =>
  useQuery({
    queryKey: giftCardKeys.brand(id),
    queryFn: ({ signal }) => cardServiceGetGiftCardBrand(id!, signal),
    enabled: Boolean(id),
  });

export const useProducts = (brandId?: string) =>
  useQuery({
    queryKey: giftCardKeys.products(brandId),
    queryFn: ({ signal }) =>
      cardServiceSearchGiftCardProducts(
        { gift_card_brand_uuids: [brandId!], page_size: MAX_PAGE_SIZE, ...LIVE_ROWS_ONLY },
        signal
      ),
    enabled: Boolean(brandId),
  });

export const useProduct = (id?: string) =>
  useQuery({
    queryKey: giftCardKeys.product(id),
    queryFn: ({ signal }) => cardServiceGetGiftCardProduct(id!, signal),
    enabled: Boolean(id),
  });

export const useDenominations = (productId?: string) =>
  useQuery({
    queryKey: giftCardKeys.denominations(productId),
    queryFn: ({ signal }) =>
      cardServiceSearchGiftCardDenominations(
        { gift_card_product_uuids: [productId!], page_size: MAX_PAGE_SIZE, ...LIVE_ROWS_ONLY },
        signal
      ),
    enabled: Boolean(productId),
  });

// ----------------------------------------------------------------------

/**
 * A catalogue write can change any list above, so all of them refetch. Generated
 * functions are always wrapped: react-query passes a context second, where they
 * expect a signal.
 */
const useCatalogueMutation = <TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>
) => {
  const queryClient = useQueryClient();
  const { t } = useTranslate('messages');

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: giftCardKeys.catalogue }),
    // The axios interceptor never toasts a 404: here the row was deleted meanwhile.
    onError: (error) => {
      if (getStatus(error) === 404) toast.error(getMessage(error) ?? t('errors.default'));
    },
  });
};

type SetStatus = { id: string; status_type: CatalogueStatus };

export const useUploadBrandLogo = () =>
  useMutation({ mutationFn: (logo: File) => cardServiceUploadGiftCardBrandLogo({ logo }) });

export const useSaveBrand = () =>
  useCatalogueMutation(
    ({
      id,
      data,
    }: {
      id?: string;
      /** `slug` is only read on create. */
      data: UpdateGiftCardBrandRestInputDTOV1 & Pick<CreateGiftCardBrandRestInputDTOV1, 'slug'>;
    }) => (id ? cardServiceUpdateGiftCardBrand(id, data) : cardServiceCreateGiftCardBrand(data))
  );

export const useSetBrandStatus = () =>
  useCatalogueMutation(({ id, status_type }: SetStatus) =>
    cardServiceSetGiftCardBrandStatus(id, { status_type })
  );

export const useDeleteBrand = () =>
  useCatalogueMutation((id: string) => cardServiceDeleteGiftCardBrand(id));

export const useSaveProduct = (brandId: string) =>
  useCatalogueMutation(
    ({ id, data }: { id?: string; data: UpdateGiftCardProductRestInputDTOV1 }) =>
      id
        ? cardServiceUpdateGiftCardProduct(id, data)
        : cardServiceCreateGiftCardProduct({ ...data, gift_card_brand_uuid: brandId })
  );

export const useSetProductStatus = () =>
  useCatalogueMutation(({ id, status_type }: SetStatus) =>
    cardServiceSetGiftCardProductStatus(id, { status_type })
  );

export const useDeleteProduct = () =>
  useCatalogueMutation((id: string) => cardServiceDeleteGiftCardProduct(id));

export const useSaveDenomination = (productId: string) =>
  useCatalogueMutation(
    ({ id, data }: { id?: string; data: UpdateGiftCardDenominationRestInputDTOV1 }) =>
      id
        ? cardServiceUpdateGiftCardDenomination(id, data)
        : cardServiceCreateGiftCardDenomination({ ...data, gift_card_product_uuid: productId })
  );

export const useSetDenominationStatus = () =>
  useCatalogueMutation(({ id, status_type }: SetStatus) =>
    cardServiceSetGiftCardDenominationStatus(id, { status_type })
  );

export const useDeleteDenomination = () =>
  useCatalogueMutation((id: string) => cardServiceDeleteGiftCardDenomination(id));
