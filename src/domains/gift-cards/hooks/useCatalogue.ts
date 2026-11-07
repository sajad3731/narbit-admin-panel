import type { BrandInput, DenominationInput, ProductInput, SearchBrandsParams } from '../api/types';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createBrand,
  createDenomination,
  createProduct,
  deleteBrand,
  deleteDenomination,
  deleteProduct,
  getBrand,
  getProduct,
  searchBrands,
  searchDenominations,
  searchProducts,
  updateBrand,
  updateDenomination,
  updateProduct,
  uploadBrandLogo,
} from '../api/endpoints';
import { giftCardKeys } from './keys';

// ----------------------------------------------------------------------

export const useSearchBrands = (params: SearchBrandsParams) =>
  useQuery({
    queryKey: giftCardKeys.brands(params),
    queryFn: ({ signal }) => searchBrands(params, signal),
    placeholderData: keepPreviousData,
  });

export const useBrand = (id?: string) =>
  useQuery({
    queryKey: giftCardKeys.brand(id),
    queryFn: ({ signal }) => getBrand(id!, signal),
    enabled: Boolean(id),
  });

export const useProducts = (brandId?: string) =>
  useQuery({
    queryKey: giftCardKeys.products(brandId),
    queryFn: ({ signal }) => searchProducts(brandId!, signal),
    enabled: Boolean(brandId),
  });

export const useProduct = (id?: string) =>
  useQuery({
    queryKey: giftCardKeys.product(id),
    queryFn: ({ signal }) => getProduct(id!, signal),
    enabled: Boolean(id),
  });

export const useDenominations = (productId?: string) =>
  useQuery({
    queryKey: giftCardKeys.denominations(productId),
    queryFn: ({ signal }) => searchDenominations(productId!, signal),
    enabled: Boolean(productId),
  });

// ----------------------------------------------------------------------

/** A catalogue write can change any list above (counts, status), so all of them refetch. */
const useCatalogueMutation = <TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: giftCardKeys.catalogue }),
  });
};

export const useUploadBrandLogo = () => useMutation({ mutationFn: uploadBrandLogo });

export const useSaveBrand = () =>
  useCatalogueMutation(({ id, data }: { id?: string; data: BrandInput }) =>
    id ? updateBrand(id, data) : createBrand(data)
  );

export const useSetBrandStatus = () =>
  useCatalogueMutation(({ id, status_type }: { id: string; status_type: 'ACTIVE' | 'INACTIVE' }) =>
    updateBrand(id, { status_type })
  );

export const useDeleteBrand = () => useCatalogueMutation(deleteBrand);

export const useSaveProduct = (brandId: string) =>
  useCatalogueMutation(({ id, data }: { id?: string; data: ProductInput }) =>
    id ? updateProduct(id, data) : createProduct(brandId, data)
  );

export const useSetProductStatus = () =>
  useCatalogueMutation(({ id, status_type }: { id: string; status_type: 'ACTIVE' | 'INACTIVE' }) =>
    updateProduct(id, { status_type })
  );

export const useDeleteProduct = () => useCatalogueMutation(deleteProduct);

export const useSaveDenomination = (productId: string) =>
  useCatalogueMutation(({ id, data }: { id?: string; data: DenominationInput }) =>
    id ? updateDenomination(id, data) : createDenomination(productId, data)
  );

export const useSetDenominationStatus = () =>
  useCatalogueMutation(({ id, status_type }: { id: string; status_type: 'ACTIVE' | 'INACTIVE' }) =>
    updateDenomination(id, { status_type })
  );

export const useDeleteDenomination = () => useCatalogueMutation(deleteDenomination);
