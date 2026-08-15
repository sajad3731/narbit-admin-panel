import type { LegalDocumentType } from '@/api/generated/api';
import type { MappedSearchKyb } from '@/domains/verification/kyb/mappers/search-kyb.mapper';
import type { DialogProps } from '@mui/material';
import type { FC } from 'react';

import { X } from 'lucide-react';
import { useState } from 'react';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Skeleton,
  Stack,
} from '@mui/material';

import { useLegalDocuments } from '@/domains/verification/kyb/hooks/useLegalDocuments';
import { useMoveToUnderReview } from '@/domains/verification/kyb/hooks/useMoveToUnderReview';
import { useUploadLegalDocument } from '@/domains/verification/kyb/hooks/useUploadLegalDocument';
import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { toast } from '@/components/snackbar';

import { LEGAL_DOCUMENT_TYPE } from '@/constants/selects';
import { DocumentRow } from './document-row';

// ----------------------------------------------------------------------

interface KybDocumentsModalProps extends DialogProps {
  row: MappedSearchKyb | null;
  /** Back to the request dialog — used by «بازگشت» and after a successful save. */
  onBack: () => void;
}

/**
 * Step 3 — one upload slot per `LegalDocumentType`.
 *
 * Already-uploaded documents come from the backend rather than from component
 * state, so a half-finished upload session picks up exactly where it stopped,
 * and «ذخیره» stays locked until every type has a file.
 */
export const KybDocumentsModal: FC<KybDocumentsModalProps> = ({ row, onBack, ...props }) => {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const [uploadingType, setUploadingType] = useState<LegalDocumentType | null>(null);

  const legalIdentityId = props.open ? (row?.id ?? null) : null;

  // =============== API CALL =============== //
  const { data, isLoading } = useLegalDocuments(legalIdentityId);
  const { mutateAsync: uploadDocument } = useUploadLegalDocument();
  const { mutateAsync: moveToUnderReview, isPending: saveLoading } = useMoveToUnderReview();

  const documents = data?.items ?? [];

  const documentByType = new Map(documents.map((document) => [document.document_type, document]));

  const isComplete = LEGAL_DOCUMENT_TYPE.every(
    ({ value }) => !!documentByType.get(value)?.file_uuid
  );

  const modalCloseHandler = (e?: any) => {
    props.onClose?.(e ?? {}, 'escapeKeyDown');
  };

  const handleUpload = async (documentType: LegalDocumentType, file: File) => {
    if (!legalIdentityId) return;

    setUploadingType(documentType);
    try {
      await uploadDocument({ id: legalIdentityId, document_type: documentType, file });
      toast.success(m('kyb.document-uploaded'));
    } catch (error) {
      // The API error toast is shown globally by the axios interceptor.
      console.error(error);
    } finally {
      setUploadingType(null);
    }
  };

  const handleSave = async () => {
    if (!legalIdentityId) return;

    try {
      await moveToUnderReview({ id: legalIdentityId });
      toast.success(m('kyb.documents-saved'));
      onBack();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Dialog fullWidth maxWidth="sm" {...props} className="ss02">
      <DialogTitle sx={{ m: 0, fontSize: '20px !important' }}>
        {t('kyb.documents-title')}
        <IconButton
          aria-label="close"
          onClick={modalCloseHandler}
          sx={{ position: 'absolute', right: 8, top: 8, color: (tm) => tm.palette.grey[500] }}
        >
          <X />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Stack direction="column" sx={{ gap: 1 }}>
          {isLoading
            ? LEGAL_DOCUMENT_TYPE.map(({ value }) => (
                <Skeleton key={value} variant="rounded" height={72} />
              ))
            : LEGAL_DOCUMENT_TYPE.map(({ value, label }) => (
                <DocumentRow
                  key={value}
                  documentType={value}
                  label={t(label)}
                  document={documentByType.get(value)}
                  loading={uploadingType === value}
                  disabled={!!uploadingType && uploadingType !== value}
                  onUpload={handleUpload}
                />
              ))}
        </Stack>
      </DialogContent>

      <DialogActions>
        {/* RTL: the first child sits on the right, so «بازگشت» comes first to
            put «ذخیره» on the outer left, as designed. */}
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
          <Button variant="outlined" onClick={onBack}>
            {t('back')}
          </Button>
          <Can perm={PERM.userUpdateLegalIdentityStatusToUnderReview}>
            <Button
              variant="contained"
              onClick={handleSave}
              loading={saveLoading}
              disabled={!isComplete || !!uploadingType}
            >
              {t('kyb.save')}
            </Button>
          </Can>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
