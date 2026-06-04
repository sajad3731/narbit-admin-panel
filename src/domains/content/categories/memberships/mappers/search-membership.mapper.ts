import type {
  CoinCategoryMembershipOutputDTOV1,
  CreateCoinCategoryMembershipRestInputDTOV1,
  ReorderCoinCategoryMembershipsRestInputDTOV1,
} from 'src/api/generated/api';

// ----------------------------------------------------------------------------- //

export interface MappedCategoryMembership {
  id: string;
  categoryId: string;
  currencyType: string;
  displayOrder: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
}

export const mapCategoryMembership = (
  membership: CoinCategoryMembershipOutputDTOV1
): MappedCategoryMembership => ({
  id: membership.coin_category_membership_uuid,
  categoryId: membership.coin_category_uuid,
  currencyType: membership.currency_type,
  displayOrder: membership.display_order,
  isDeleted: membership.is_deleted,
  createdAt: membership.created_at,
  updatedAt: membership.updated_at,
  createdByAdmin: membership.created_by_admin,
  updatedByAdmin: membership.updated_by_admin,
});

// ----------------------------------------------------------------------------- //

export interface MappedCreateMembershipInput {
  currencyType: string;
  displayOrder?: number;
}

export const mapCreateMembershipInput = (
  input: MappedCreateMembershipInput
): CreateCoinCategoryMembershipRestInputDTOV1 => ({
  currency_type: input.currencyType,
  display_order: input.displayOrder ?? 0,
});

// ----------------------------------------------------------------------------- //

export interface MappedReorderMembershipsInput {
  items: { id: string; displayOrder: number }[];
}

export const mapReorderMembershipsInput = (
  input: MappedReorderMembershipsInput
): ReorderCoinCategoryMembershipsRestInputDTOV1 => ({
  items: input.items.map((item) => ({
    membership_uuid: item.id,
    display_order: item.displayOrder,
  })),
});
