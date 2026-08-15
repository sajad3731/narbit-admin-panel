import type {
  KycAssessTarget,
  MappedSearchKyc,
} from '@/domains/verification/kyc/mappers/search-kyc.mapper';

import { useCallback, useState } from 'react';

// ----------------------------------------------------------------------

/** What the open dialog does with the row: look at it, assess it, or reject it. */
export type KycModalMode = 'view' | 'review' | 'reject';

interface KycModalState {
  mode: KycModalMode;
  target: KycAssessTarget;
  row: MappedSearchKyc;
  /**
   * Kept separate from `state === null` so the dialog holds its content through
   * the closing transition instead of blanking out mid-fade.
   */
  open: boolean;
}

/**
 * One dialog at a time, described by what it acts on rather than by a boolean
 * per dialog — review, reject and view are the same two documents seen three
 * ways, so `{ mode, target, row }` is the whole state.
 */
export const useKycModal = () => {
  const [state, setState] = useState<KycModalState | null>(null);

  const open = useCallback((mode: KycModalMode, target: KycAssessTarget, row: MappedSearchKyc) => {
    setState({ mode, target, row, open: true });
  }, []);

  const close = useCallback(() => {
    setState((current) => (current ? { ...current, open: false } : current));
  }, []);

  /**
   * Moves the open dialog to another mode on the same request, optionally
   * carrying a patched row (e.g. the national card that was just approved).
   */
  const goTo = useCallback(
    (mode: KycModalMode, target: KycAssessTarget, row?: Partial<MappedSearchKyc>) => {
      setState((current) =>
        current
          ? { ...current, mode, target, row: { ...current.row, ...row }, open: true }
          : current
      );
    },
    []
  );

  const isOpen = useCallback(
    (mode: KycModalMode) => Boolean(state?.open) && state?.mode === mode,
    [state]
  );

  return {
    state,
    row: state?.row ?? null,
    target: state?.target ?? null,
    open,
    close,
    goTo,
    isOpen,
  };
};
