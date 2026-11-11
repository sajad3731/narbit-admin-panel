import type {
  GiftCardCodeMaskedOutputDTOV1,
  GiftCardOrderDetailOutputDTOV1,
} from '@/api/generated/api';
import type { FC } from 'react';

import { CirclePlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button, Card, CardContent, CardHeader, Divider, Stack } from '@mui/material';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useVoidCode } from '@/domains/gift-cards/hooks/useOrder';
import { isOrderConflict } from '@/domains/gift-cards/utils/api-errors';
import { useTranslate } from '@/locales';

import { AddCodeDialog } from './add-code-dialog';
import { CodeRow } from './code-row';
import { ReasonDialog } from './reason-dialog';

// ----------------------------------------------------------------------

/**
 * Units paid for, from the settlement event. `delivered_quantity` drops on a void, and
 * a replacement is only for a voided code: runbook §2 forbids topping up a partial order.
 */
const getSettledQuantity = ({ events }: GiftCardOrderDetailOutputDTOV1) => {
  const settlement = events.find(
    ({ event_type }) => event_type === 'COMPLETED' || event_type === 'PARTIALLY_COMPLETED'
  );
  return Number(settlement?.payload?.delivered_quantity ?? 0);
};

export const CodesCard: FC<{ order: GiftCardOrderDetailOutputDTOV1 }> = ({ order }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const [voiding, setVoiding] = useState<GiftCardCodeMaskedOutputDTOV1 | null>(null);
  const [adding, setAdding] = useState(false);

  const voidCode = useVoidCode(order.gift_card_order_uuid);

  const onVoid = async (reason: string) => {
    if (!voiding) return;
    try {
      await voidCode.mutateAsync({ codeId: voiding.gift_card_code_uuid, reason });
      toast.success(tMessages('gift-card.code-voided'));
      setVoiding(null);
    } catch (error) {
      // After a conflict the void no longer applies; otherwise the reason is kept to retry.
      if (isOrderConflict(error)) setVoiding(null);
    }
  };

  const liveCount = order.codes.filter((code) => !code.is_voided).length;
  const voidedCount = order.codes.length - liveCount;
  const settledQuantity = getSettledQuantity(order);
  const canReplace = liveCount < settledQuantity;

  return (
    <Card>
      <CardHeader
        title={t('gift-card.codes.title')}
        subheader={
          <span className="ss02">
            {t('gift-card.codes.live', {
              live: liveCount,
              total: settledQuantity || order.quantity,
            })}
            {voidedCount > 0 && ` · ${t('gift-card.codes.voided-count', { count: voidedCount })}`}
          </span>
        }
        slotProps={{ title: { variant: 'subtitle1' } }}
        action={
          canReplace && (
            <Can perm={PERM.cardServiceAddGiftCardCode}>
              <Button
                variant="contained"
                startIcon={<CirclePlus size={18} />}
                onClick={() => setAdding(true)}
              >
                {t('gift-card.codes.add')}
              </Button>
            </Can>
          )
        }
      />
      <CardContent sx={{ pt: 1 }}>
        <Stack divider={<Divider flexItem sx={{ borderStyle: 'dashed' }} />}>
          {order.codes.map((code) => (
            <CodeRow key={code.gift_card_code_uuid} code={code} onVoid={() => setVoiding(code)} />
          ))}
        </Stack>
      </CardContent>

      <ReasonDialog
        open={!!voiding}
        title={t('gift-card.codes.void-title', { last4: voiding?.code_last4 ?? '' })}
        label={t('gift-card.codes.void-label')}
        helperText={t('gift-card.codes.void-help')}
        confirmLabel={t('gift-card.actions.void')}
        color="error"
        loading={voidCode.isPending}
        onConfirm={(reason) => void onVoid(reason)}
        onClose={() => setVoiding(null)}
      />
      <AddCodeDialog open={adding} order={order} onClose={() => setAdding(false)} />
    </Card>
  );
};
