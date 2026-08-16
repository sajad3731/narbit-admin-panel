import type { LegalDocumentOutputDTOV1, LegalDocumentType } from '@/api/generated/api';
import type { FC } from 'react';

import { CircleCheck, Upload } from 'lucide-react';
import { useRef } from 'react';

import { Button, Stack, Typography, useTheme } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

// ----------------------------------------------------------------------

const ACCEPTED_FILE_TYPES = 'image/*,application/pdf';

interface DocumentRowProps {
  documentType: LegalDocumentType;
  label: string;
  /** The document as the backend has it — `undefined` until something is uploaded. */
  document?: LegalDocumentOutputDTOV1;
  loading?: boolean;
  disabled?: boolean;
  onUpload: (documentType: LegalDocumentType, file: File) => void;
}

/**
 * One document slot. Uploading a type that already has a file replaces it, so
 * the same button doubles as "re-upload" once the row is green.
 */
export const DocumentRow: FC<DocumentRowProps> = ({
  documentType,
  label,
  document,
  loading,
  disabled,
  onUpload,
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const inputRef = useRef<HTMLInputElement>(null);

  const isUploaded = !!document?.file_uuid;

  return (
    <Stack
      direction="row"
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        px: 3,
        py: 2,
        borderRadius: 1,
        bgcolor: isUploaded ? 'success.lighter' : 'background.neutral',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={ACCEPTED_FILE_TYPES}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onUpload(documentType, file);
          // Reset so picking the same file twice in a row still fires `change`.
          event.target.value = '';
        }}
      />

      <Typography
        variant="subtitle2"
        sx={{ color: isUploaded ? theme.palette.success.dark : 'text.primary' }}
      >
        {label}
      </Typography>

      {/* Without the upload permission the slot still reports what the backend
          holds — only the picker itself goes away. */}
      <Can
        perm={PERM.userUploadLegalDocument}
        fallback={
          <Typography
            variant="button"
            noWrap
            sx={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            {isUploaded ? (document?.file_name ?? t('kyb.uploaded-file')) : '-'}
          </Typography>
        }
      >
        <Button
          variant="soft"
          color={isUploaded ? 'success' : 'inherit'}
          loading={loading}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          startIcon={isUploaded ? <CircleCheck size={20} /> : undefined}
          endIcon={isUploaded ? undefined : <Upload size={20} />}
          sx={{ maxWidth: 220, minWidth: 96 }}
        >
          <Typography variant="button" noWrap sx={{ overflow: 'hidden' }}>
            {isUploaded ? (document?.file_name ?? t('kyb.uploaded-file')) : t('kyb.upload')}
          </Typography>
        </Button>
      </Can>
    </Stack>
  );
};
