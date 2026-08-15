import type { TableHeadCellProps } from '@/components/table';
import type { KycRejectionValues } from '@/domains/verification/kyc/hooks/useKycAssessment';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { kycSearchConfig } from '@/configs/search-configs';
import { useKycAssessment } from '@/domains/verification/kyc/hooks/useKycAssessment';
import { useKycStats } from '@/domains/verification/kyc/hooks/useKycStats';
import { useSearchKyc } from '@/domains/verification/kyc/hooks/useSearchKyc';
import {
  KYC_TAB,
  isAllRequestsTab,
  kycTargetImageUrl,
  mapKycTabToAssessTarget,
  mapKycTabToParams,
  type KycAssessTarget,
  type KycTab,
  type MappedSearchKyc,
  type MappedSearchKycInput,
} from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import { useTranslate } from '@/locales';

import { useTable } from '@/components/table';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { defaultValues, getFormSchema, type FormValues } from './components/schema';
import { useKycModal } from './use-kyc-modal';

// ----------------------------------------------------------------------

/**
 * Owns all state and data orchestration for the level-2 verification page: the
 * tab presets, the filter form, the requests query, and the review → reject →
 * commitment modal flow. The page component keeps only rendering.
 */
export const useKycPage = () => {
  const { t } = useTranslate('common');

  const [tab, setTab] = useState<KycTab>(KYC_TAB.NEW_REQUEST);
  const isAllRequests = isAllRequestsTab(tab);

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const modal = useKycModal();

  // =============== FORM =============== //

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getFormSchema(t), [t]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues,
    mode: 'onBlur',
  });

  // =============== API CALL =============== //

  const params = useTableSearchParams<MappedSearchKycInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: [
      'consent_document_assess_type',
      'national_card_assess_type',
      'kyc_flow_type',
      'national_card_serial_number',
      'kyc_video_status_type',
    ],
    searchConfig: kycSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchKyc({ ...mapKycTabToParams(tab), ...params });
  const { data: kycStats, isFetching: statsLoading } = useKycStats();

  const rows = data?.rows ?? [];

  // =============== ASSESSMENT =============== //

  // The open modal decides which document is being assessed; outside a modal
  // the target is unused, so the national card is a harmless default.
  const {
    approve,
    reject,
    isPending: isAssessing,
  } = useKycAssessment(modal.state?.target ?? 'nationalCard');

  const handleApprove = useCallback(async () => {
    const row = modal.row;
    if (!(await approve(row)) || !row) return;

    // Approving the national card unblocks the commitment, so the flow
    // continues straight into it. The row is patched locally because the tab's
    // filters may drop it from the refetched page.
    if (modal.state?.target === 'nationalCard' && !row.isCommitmentApproved) {
      modal.goTo('review', 'commitment', {
        national_card_assess_type: 'APPROVED',
        isNationalCardApproved: true,
      });
      return;
    }

    modal.close();
  }, [approve, modal]);

  const handleReject = useCallback(
    async (values: KycRejectionValues) => {
      if (await reject(modal.row, values)) modal.close();
    },
    [reject, modal]
  );

  // =============== ROW ACTIONS =============== //

  const openView = useCallback(
    (row: MappedSearchKyc, target: KycAssessTarget) => modal.open('view', target, row),
    [modal]
  );

  const openReview = useCallback(
    (row: MappedSearchKyc) => {
      const target = mapKycTabToAssessTarget(tab);
      if (target) modal.open('review', target, row);
    },
    [modal, tab]
  );

  const goToReject = useCallback(
    () => modal.state && modal.goTo('reject', modal.state.target),
    [modal]
  );

  const backToReview = useCallback(
    () => modal.state && modal.goTo('review', modal.state.target),
    [modal]
  );

  // =============== MODAL CONTENT =============== //

  // Title/image depend only on which document is open and why, so they are
  // resolved once here rather than by three ternaries per dialog.
  const modalContent = useMemo(() => {
    const { mode, target, row } = modal.state ?? {};
    if (!mode || !target || !row) return { title: null, imageLabel: null, imageUrl: null };

    const isNationalCard = target === 'nationalCard';

    const titleKey = {
      review: isNationalCard ? 'review-national-card' : 'review-commitment',
      reject: isNationalCard ? 'reject-reason-national-card' : 'reject-reason-commitment',
      view: isNationalCard ? 'view-national-card' : 'view-commitment',
    }[mode];

    return {
      title: t(titleKey),
      imageLabel: t(isNationalCard ? 'national-card-image' : 'commitment-image'),
      imageUrl: kycTargetImageUrl(row, target),
    };
  }, [modal.state, t]);

  // =============== TABLE DATA =============== //

  const tableHead: TableHeadCellProps<keyof MappedSearchKyc>[] = useMemo(() => {
    const base: TableHeadCellProps<keyof MappedSearchKyc>[] = [
      { label: t('row') },
      { label: t('full-name') },
      { label: t('phone-number') },
      { label: t('national-code') },
      { label: t('request-date'), id: 'created_at' },
    ];

    const allRequestsOnly: TableHeadCellProps<keyof MappedSearchKyc>[] = [
      { label: t('national-card-serial') },
      { label: t('kyc-flow-type') },
      { label: t('kyc-video-status') },
      { label: t('national-card-image') },
      { label: t('commitment-image') },
    ];

    return [
      ...base,
      ...(isAllRequests ? allRequestsOnly : []),
      { label: t('action'), align: 'center' as const },
    ];
  }, [t, isAllRequests]);

  return {
    t,
    tab,
    setTab,
    isAllRequests,
    table,
    tableHead,
    methods,
    rows,
    total: data?.total ?? 0,
    isLoading: isFetching || statsLoading,
    kycStats,
    statsLoading,
    // modal flow
    modal,
    modalContent,
    isAssessing,
    openView,
    openReview,
    goToReject,
    backToReview,
    handleApprove,
    handleReject,
  };
};
