import type { GiftCardCodeDTO, GiftCardOrderDTO } from '@/domains/gift-cards/api/types';
import type { FC } from 'react';

import { CirclePlus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button, Card, CardContent, CardHeader, Divider, Stack } from '@mui/material';

import { Can } from '@/auth/guard';
import { useVoidCode } from '@/domains/gift-cards/hooks/useOrder';
import { GC_PERM } from '@/domains/gift-cards/permissions';
import { useTranslate } from '@/locales';

import { AddCodeDialog } from './add-code-dialog';
import { CodeRow } from './code-row';
import { ReasonDialog } from './reason-dialog';

// ----------------------------------------------------------------------

export const CodesCard: FC<{ order: GiftCardOrderDTO }> = ({ order }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const [voiding, setVoiding] = useState<GiftCardCodeDTO | null>(null);
  const [adding, setAdding] = useState(false);

  const voidCode = useVoidCode(order.gift_card_order_uuid);

  const onVoid = async (reason: string) => {
    if (!voiding) return;
    try {
      await voidCode.mutateAsync({
        codeId: voiding.gift_card_code_uuid,
        version: order.version,
        reason,
      });
      toast.success(tMessages('gift-card.code-voided'));
      setVoiding(null);
    } catch {
      // conflicts reload the order; the rest are toasted by the interceptor
      setVoiding(null);
    }
  };

  // TODO(backoffice): a replacement is only for a voided code (runbook §2 forbids topping
  // up a partial order), so the button needs a void to replace. The server decides.
  const liveCount = order.codes.filter((code) => !code.voided_at).length;
  const canReplace = liveCount < order.codes.length && liveCount < order.quantity;

  return (
    <Card>
      <CardHeader
        title={t('gift-card.codes.title')}
        slotProps={{ title: { variant: 'subtitle1' } }}
        action={
          canReplace && (
            <Can perm={GC_PERM.addCode}>
              <Button
                variant="outlined"
                color="inherit"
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
