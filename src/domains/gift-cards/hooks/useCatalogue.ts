import type {
  CardServiceSearchGiftCardBrandsParams,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType as CatalogueStatus,
  UpdateGiftCardBrandRestInputDTOV1,
  UpdateGiftCardDenominationRestInputDTOV1,
  UpdateGiftCardProductRestInputDTOV1,
} from '@/api/generated/api';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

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

import { MAX_PAGE_SIZE } from '../constants';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

export const useSearchBrands = (params: CardServiceSearchGiftCardBrandsParams) =>
  useQuery({
    queryKey: giftCardKeys.brands(params),
    queryFn: ({ signal }) => cardServiceSearchGiftCardBrands(params, signal),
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
        { gift_card_brand_uuids: [brandId!], page_size: MAX_PAGE_SIZE },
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
        { gift_card_product_uuids: [productId!], page_size: MAX_PAGE_SIZE },
        signal
      ),
    enabled: Boolean(productId),
  });

// ----------------------------------------------------------------------

/** A catalogue write can change any list above, so all of them refetch. */
const useCatalogueMutation = <TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: giftCardKeys.catalogue }),
  });
};

type SetStatus = { id: string; status_type: CatalogueStatus };

export const useUploadBrandLogo = () =>
  useMutation({ mutationFn: (logo: File) => cardServiceUploadGiftCardBrandLogo({ logo }) });

export const useSaveBrand = () =>
  useCatalogueMutation(({ id, data }: { id?: string; data: UpdateGiftCardBrandRestInputDTOV1 }) =>
    id ? cardServiceUpdateGiftCardBrand(id, data) : cardServiceCreateGiftCardBrand(data)
  );

export const useSetBrandStatus = () =>
  useCatalogueMutation(({ id, status_type }: SetStatus) =>
    cardServiceSetGiftCardBrandStatus(id, { status_type })
  );

export const useDeleteBrand = () => useCatalogueMutation(cardServiceDeleteGiftCardBrand);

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

export const useDeleteProduct = () => useCatalogueMutation(cardServiceDeleteGiftCardProduct);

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
  useCatalogueMutation(cardServiceDeleteGiftCardDenomination);
