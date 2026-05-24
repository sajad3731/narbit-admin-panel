import type { UpdateCoinFaqRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateFaqInput {
  id: string;
  question?: string | null;
  answer?: string | null;
  displayOrder?: number | null;
  isPublished?: boolean | null;
  currencyType?: string | null;
  coinCategoryId?: string | null;
}

export const mapUpdateFaqInput = (
  input: MappedUpdateFaqInput
): UpdateCoinFaqRestInputDTOV1 & { id: string } => ({
  id: input.id,
  question: input.question ?? undefined,
  answer: input.answer ?? undefined,
  display_order: input.displayOrder ?? undefined,
  is_published: input.isPublished ?? undefined,
  currency_type: input.currencyType ?? null,
  coin_category_uuid: input.coinCategoryId ?? null,
});
