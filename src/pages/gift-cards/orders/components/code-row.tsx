import type {
  GiftCardCodeMaskedOutputDTOV1,
  RevealGiftCardCodeOutputDTOV1,
} from '@/api/generated/api';
import type { FC } from 'react';

import { Ban, Copy, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import {
  Button,
  Chip,
  IconButton,
  LinearProgress,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

import { Can } from '@/auth/guard';
import { revealCode } from '@/domains/gift-cards/api/endpoints';
import { REVEAL_VISIBLE_SECONDS } from '@/domains/gift-cards/constants';
import { PERM } from '@/auth/permissions.generated';
import { REVEAL_PERMS } from '@/domains/gift-cards/permissions';
import { getMessage, getStatus } from '@/domains/gift-cards/utils/api-errors';
import { useTranslate } from '@/locales';

import { fDateTime } from '../../utils';

import { ReasonDialog } from './reason-dialog';

// ----------------------------------------------------------------------

/** Holds the plain code in this row's state only, for 60 seconds, then forgets it. */
const useRevealedCode = () => {
  const [revealed, setRevealed] = useState<RevealGiftCardCodeOutputDTOV1 | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!revealed) return undefined;

    const hideAt = Date.now() + REVEAL_VISIBLE_SECONDS * 1000;
    const tick = () => {
      const left = Math.ceil((hideAt - Date.now()) / 1000);
      setSecondsLeft(Math.max(left, 0));
      if (left <= 0) setRevealed(null);
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [revealed]);

  return { revealed, secondsLeft, show: setRevealed, hide: () => setRevealed(null) };
};

// ----------------------------------------------------------------------

/** One revealed secret with its own copy button, so the operator never retypes it. */
const SecretLine: FC<{ label?: string; value: string }> = ({ label, value }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(tMessages('common.copy-success'));
    } catch {
      toast.error(tMessages('common.copy-failed'));
    }
  };

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <Typography
        variant="subtitle2"
        dir="ltr"
        sx={{ flexGrow: 1, fontFamily: 'monospace', wordBreak: 'break-all', textAlign: 'start' }}
      >
        {label && (
          <Typography component="span" variant="caption" sx={{ color: 'text.secondary', mr: 1 }}>
            {label}
          </Typography>
        )}
        {value}
      </Typography>
      <Tooltip title={t('gift-card.actions.copy')}>
        <IconButton
          size="small"
          aria-label={t('gift-card.actions.copy')}
          onClick={() => void copy()}
        >
          <Copy size={16} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
};

// ----------------------------------------------------------------------

interface CodeRowProps {
  code: GiftCardCodeMaskedOutputDTOV1;
  onVoid: () => void;
}

export const CodeRow: FC<CodeRowProps> = ({ code, onVoid }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const { revealed, secondsLeft, show, hide } = useRevealedCode();

  const [askReason, setAskReason] = useState(false);
  const [revealing, setRevealing] = useState(false);

  const voided = code.is_voided;

  const onReveal = async (reason: string) => {
    setRevealing(true);
    try {
      show(await revealCode(code.gift_card_code_uuid, reason));
      setAskReason(false);
    } catch (error) {
      // Every other failure is toasted by the axios interceptor, which skips a 404.
      if (getStatus(error) === 404) toast.error(getMessage(error) ?? tMessages('errors.default'));
    } finally {
      setRevealing(false);
    }
  };

  return (
    <Stack spacing={1} sx={{ py: 1.5 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography
            variant="body2"
            dir="ltr"
            sx={{
              fontFamily: 'monospace',
              color: voided ? 'text.disabled' : 'text.primary',
              textDecoration: voided ? 'line-through' : 'none',
            }}
          >
            •••• {code.code_last4}
          </Typography>
          {voided && (
            <Chip size="small" variant="soft" color="error" label={t('gift-card.codes.voided')} />
          )}
          {code.has_pin && (
            <Chip size="small" variant="outlined" label={t('gift-card.fields.pin')} />
          )}
          {code.has_redemption_link && (
            <Chip size="small" variant="outlined" label={t('gift-card.fields.link')} />
          )}
          {code.expires_at && (
            <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
              {t('gift-card.codes.expires', { date: fDateTime(code.expires_at, 'YYYY/MM/DD') })}
            </Typography>
          )}
        </Stack>

        {!voided && (
          <Stack direction="row" spacing={1}>
            <Can allOf={REVEAL_PERMS}>
              <Button
                size="small"
                color="inherit"
                startIcon={<Eye size={16} />}
                disabled={!!revealed}
                onClick={() => setAskReason(true)}
              >
                {t('gift-card.actions.reveal')}
              </Button>
            </Can>
            <Can perm={PERM.cardServiceVoidGiftCardCode}>
              <Button size="small" color="error" startIcon={<Ban size={16} />} onClick={onVoid}>
                {t('gift-card.actions.void')}
              </Button>
            </Can>
          </Stack>
        )}
      </Stack>

      {voided && code.void_reason && (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {t('gift-card.codes.void-reason', {
            admin: code.voided_by_admin ?? '-',
            reason: code.void_reason,
          })}
        </Typography>
      )}

      {revealed && (
        <Stack
          spacing={1}
          sx={{
            p: 1.5,
            borderRadius: 1,
            bgcolor: 'background.neutral',
            border: (theme) => `1px dashed ${theme.vars.palette.warning.main}`,
          }}
        >
          <SecretLine value={revealed.code} />
          {revealed.pin && <SecretLine label="PIN" value={revealed.pin} />}
          {revealed.redemption_link && <SecretLine value={revealed.redemption_link} />}
          <LinearProgress
            color="warning"
            variant="determinate"
            value={(secondsLeft / REVEAL_VISIBLE_SECONDS) * 100}
          />
          <Stack
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
          >
            <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
              {t('gift-card.codes.hides-in', { seconds: secondsLeft })}
            </Typography>
            <Button size="small" color="inherit" startIcon={<EyeOff size={16} />} onClick={hide}>
              {t('gift-card.actions.hide')}
            </Button>
          </Stack>
        </Stack>
      )}

      <ReasonDialog
        open={askReason}
        title={t('gift-card.codes.reveal-title')}
        label={t('gift-card.codes.reveal-reason')}
        helperText={t('gift-card.codes.reveal-help')}
        confirmLabel={t('gift-card.actions.reveal')}
        loading={revealing}
        onConfirm={(reason) => void onReveal(reason)}
        onClose={() => setAskReason(false)}
      />
    </Stack>
  );
};
