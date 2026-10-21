import type { UserSearchBankAccountsParams } from '@/api/generated/api';

import { useUserSearchBankAccounts } from '@/api/generated/api';

export type BankAccountOwnerLookup = Pick<
  UserSearchBankAccountsParams,
  'sheba_number' | 'card_number'
>;

/** Enough to tell one owner from several; an account is rarely saved more than once. */
const LOOKUP_PAGE_SIZE = 10;

/**
 * The uuid of the user a sheba or card number is registered to, or `null` when
 * no user has it — or when several do, since then there is no single account
 * to credit.
 */
export const useBankAccountOwner = (lookup?: BankAccountOwnerLookup | null) =>
  useUserSearchBankAccounts(
    lookup ? { ...lookup, page: 1, page_size: LOOKUP_PAGE_SIZE } : undefined,
    {
      query: {
        queryKey: ['bank-accounts', 'owner', lookup],
        enabled: Boolean(lookup),
        select: ({ items }) => {
          const owners = new Set(items.map(({ user_uuid }) => user_uuid));
          return owners.size === 1 ? items[0].user_uuid : null;
        },
      },
    }
  );
