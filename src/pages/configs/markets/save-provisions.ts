import type { DetailsConfigFormValues } from './schema';
import type { MappedCreateProvisionInput } from '@/domains/provisions/mappers/create-provision.mapper';
import type { MappedUpdateProvisionInput } from '@/domains/provisions/mappers/update-provision.mapper';

// ================================================================= //

interface ProvisionMutations {
  createProvision: (input: MappedCreateProvisionInput) => Promise<unknown>;
  updateProvision: (input: MappedUpdateProvisionInput) => Promise<unknown>;
}

/**
 * Persist the providers list of the market form, one request per row, in order.
 *
 * - Every row backed by a saved provision is sent (its status, priority or
 *   coefficient may have changed), plus any provider newly switched on.
 * - Activations go first, so no step leaves the pair without an active provision
 *   while another one is being switched off. The sort is stable, so rows keep
 *   their display order within each group.
 * - A cleared coefficient is sent as `null` instead of dropping the whole row,
 *   which used to lose that row's status change without a word.
 */
export const saveProvisions = async (
  provisions: DetailsConfigFormValues['provisions'],
  { createProvision, updateProvision }: ProvisionMutations
) => {
  const rows = provisions
    .filter(
      (item) =>
        (item.status === 'ACTIVE' || item.provisionId) &&
        item.baseCurrency &&
        item.quoteCurrency &&
        typeof item.priority === 'number' &&
        item.strategy
    )
    .sort((a, b) => Number(b.status === 'ACTIVE') - Number(a.status === 'ACTIVE'));

  for (const item of rows) {
    const input: MappedCreateProvisionInput = {
      priceProviderId: item.providerId,
      baseCurrency: item.baseCurrency!,
      quoteCurrency: item.quoteCurrency!,
      priority: item.priority!,
      strategy: item.strategy!,
      status: item.status ?? 'INACTIVE',
      coefficient: item.coefficient || null,
    };

    if (item.provisionId) {
      await updateProvision({ id: item.provisionId, ...input });
    } else {
      await createProvision(input);
    }
  }
};
