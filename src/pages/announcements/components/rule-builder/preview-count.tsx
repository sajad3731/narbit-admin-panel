import type { FC } from 'react';
import type { ApiFieldError } from '@/domains/announcements/utils/api-errors';
import type { RuleCatalog } from '@/domains/announcements/utils/rule-catalog';
import type { RuleNodeModel } from '@/domains/announcements/utils/rule-tree';

import { isEqual } from 'es-toolkit';
import { Users, Hourglass } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';

import { Alert, Stack, Button, Typography, LinearProgress } from '@mui/material';

import { useTranslate } from '@/locales';
import { usePreviewAudienceCount } from '@/domains/announcements/hooks/useAnnouncementAudience';
import { serializeRule, validateRuleTree } from '@/domains/announcements/utils/rule-tree';
import { isTimeoutError, getApiFieldErrors } from '@/domains/announcements/utils/api-errors';

// ----------------------------------------------------------------------

type Props = {
  rule: RuleNodeModel;
  catalog: RuleCatalog;
  /** Local problems found before sending — the builder should show them. */
  onInvalid: () => void;
  /** 422 from the dry-run: hand the node paths to the builder. */
  onServerErrors: (errors: ApiFieldError[]) => void;
};

type Result =
  { kind: 'count'; count: number; rule: unknown } | { kind: 'timeout' } | { kind: 'error' };

/** Dry-run: how many users the rule matches right now. Nothing is stored. */
export const PreviewCount: FC<Props> = ({ rule, catalog, onInvalid, onServerErrors }) => {
  const { t } = useTranslate('common');
  const preview = usePreviewAudienceCount();
  const abortRef = useRef<AbortController | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const run = async () => {
    if (validateRuleTree(rule, catalog).size) {
      onInvalid();
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const payload = serializeRule(rule);

    setResult(null);
    try {
      const { matched_count } = await preview.mutateAsync({
        rule: payload,
        signal: controller.signal,
      });
      setResult({ kind: 'count', count: matched_count, rule: payload });
    } catch (error) {
      if (controller.signal.aborted) return;
      if (isTimeoutError(error)) {
        setResult({ kind: 'timeout' });
        return;
      }
      const fieldErrors = getApiFieldErrors(error);
      if (fieldErrors.length) onServerErrors(fieldErrors);
      setResult({ kind: 'error' });
    }
  };

  const outdated = result?.kind === 'count' && !isEqual(result.rule, serializeRule(rule));

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
        <Button
          variant="outlined"
          startIcon={<Users size={16} />}
          loading={preview.isPending}
          onClick={run}
        >
          {t('announcement.preview-count.button')}
        </Button>
        {preview.isPending && (
          <Button color="inherit" onClick={() => abortRef.current?.abort()}>
            {t('cancel')}
          </Button>
        )}
        {result?.kind === 'count' && (
          <Typography
            variant="body2"
            className="ss02"
            aria-live="polite"
            sx={{
              color: outdated ? 'text.disabled' : 'text.primary',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {t('announcement.preview-count.result', { count: result.count })}
            {outdated && ` · ${t('announcement.preview-count.outdated')}`}
          </Typography>
        )}
      </Stack>

      {preview.isPending && (
        <Stack spacing={0.5}>
          <LinearProgress />
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('announcement.preview-count.loading')}
          </Typography>
        </Stack>
      )}

      {result?.kind === 'timeout' && (
        <Alert
          severity="warning"
          icon={<Hourglass size={20} />}
          action={
            <Button color="inherit" size="small" onClick={run}>
              {t('announcement.retry')}
            </Button>
          }
        >
          {t('announcement.preview-count.timeout')}
        </Alert>
      )}
      {result?.kind === 'error' && (
        <Alert severity="error">{t('announcement.preview-count.error')}</Alert>
      )}
    </Stack>
  );
};
