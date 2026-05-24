import type { CreateCoinFaqRestInputDTOV1 } from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateFaqInput {
  question: string;
  answer: string;
  displayOrder?: number;
  isPublished?: boolean;
  currencyType?: string | null;
  coinCategoryId?: string | null;
}

export const mapCreateFaqInput = (input: MappedCreateFaqInput): CreateCoinFaqRestInputDTOV1 => ({
  question: input.question,
  answer: input.answer,
  display_order: input.displayOrder ?? 0,
  is_published: input.isPublished ?? false,
  currency_type: input.currencyType ?? null,
  coin_category_uuid: input.coinCategoryId ?? null,
});
