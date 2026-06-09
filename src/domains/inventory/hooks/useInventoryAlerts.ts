import * as z from 'zod';

import { useGetInventoryAlertsApiV1AdminOtcInventoryAlertsGet } from 'src/api/generated/api';

type OriginalQueryOptions = Parameters<typeof useGetInventoryAlertsApiV1AdminOtcInventoryAlertsGet>;

const AlertSchema = z.object({
  provider_name: z.string(),
  currency_type: z.string(),
  state: z.enum(['WARN', 'ALERT', 'NEGATIVE']),
  current_balance: z.string(),
  desired_balance: z.string(),
  deviation_percent: z.string().nullable(),
  timestamp: z.string(),
});

const AlertsSchema = z.array(AlertSchema);

export type MappedInventoryAlert = {
  providerName: string;
  currencyType: string;
  state: 'WARN' | 'ALERT' | 'NEGATIVE';
  currentBalance: string;
  desiredBalance: string;
  deviationPercent: string | null;
  timestamp: string;
};

const validateAlerts = (raw: unknown): MappedInventoryAlert[] => {
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (raw && typeof raw === 'object' && Array.isArray((raw as any).items)) {
    list = (raw as { items: unknown[] }).items;
  } else if (raw && typeof raw === 'object' && Array.isArray((raw as any).alerts)) {
    list = (raw as { alerts: unknown[] }).alerts;
  } else {
    return [];
  }

  const out: MappedInventoryAlert[] = [];
  list.forEach((entry) => {
    let candidate: unknown = entry;
    if (typeof entry === 'string') {
      try {
        candidate = JSON.parse(entry);
      } catch {
        console.warn('inventory-alerts: dropping non-JSON string entry');
        return;
      }
    }
    const result = AlertSchema.safeParse(candidate);
    if (!result.success) {
      console.warn('inventory-alerts: dropping malformed entry', result.error.issues);
      return;
    }
    out.push({
      providerName: result.data.provider_name,
      currencyType: result.data.currency_type,
      state: result.data.state,
      currentBalance: result.data.current_balance,
      desiredBalance: result.data.desired_balance,
      deviationPercent: result.data.deviation_percent,
      timestamp: result.data.timestamp,
    });
  });
  return out;
};

export interface UseInventoryAlertsInput {
  limit?: number;
}

export const useInventoryAlerts = (
  { limit = 100 }: UseInventoryAlertsInput = {},
  options?: OriginalQueryOptions[1]
) =>
  useGetInventoryAlertsApiV1AdminOtcInventoryAlertsGet(
    { limit },
    {
      query: {
        queryKey: ['inventory-alerts', { limit }],
        ...options?.query,
        select: validateAlerts,
      },
    }
  );

export { AlertsSchema };
