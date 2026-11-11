import type { AppendGiftCardDiscountCodeAudienceOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { Download, FileSpreadsheet, Upload as UploadIcon, X } from 'lucide-react';
import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';

import { Dialog } from '@/components/dialog';
import { Scrollbar } from '@/components/scrollbar';
import { Upload } from '@/components/upload';

import { useAppendDiscountAudience } from '@/domains/gift-cards/hooks/useDiscountCodes';
import { getMessage } from '@/domains/gift-cards/utils/api-errors';
import { AUDIENCE_UNRESOLVED_REASONS } from '@/domains/gift-cards/utils/discount-rules';
import { useTranslate } from '@/locales';
import { fData, fNumber } from '@/utils/number';

import { downloadCsv } from '../../utils';

// ----------------------------------------------------------------------

type Result = AppendGiftCardDiscountCodeAudienceOutputDTOV1;

const KNOWN_REASONS: readonly string[] = AUDIENCE_UNRESOLVED_REASONS;

/** The file's own header and columns, so a sample opens straight in a spreadsheet. */
export const downloadAudienceSample = () =>
  downloadCsv('discount-audience-sample.csv', [
    ['user_uuid', 'phone_number'],
    ['00000000-0000-0000-0000-000000000000', ''],
    ['', '09120000000'],
  ]);

const Count: FC<{ label: string; value: number; color?: string }> = ({ label, value, color }) => (
  <Box sx={{ flex: 1, p: 2, borderRadius: 1.5, bgcolor: 'background.neutral' }} className="ss02">
    <Typography variant="h4" sx={{ color }}>
      {fNumber(value)}
    </Typography>
    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
  </Box>
);

interface AudienceUploadDialogProps {
  codeId: string;
  code: string;
  open: boolean;
  onClose: () => void;
}

/**
 * Two steps in one dialog: pick the CSV, then read what the server made of it. The
 * result stays up until the admin closes it, with every row that was not added listed
 * by its row number and reason, so nothing a file contained is dropped unseen.
 */
export const AudienceUploadDialog: FC<AudienceUploadDialogProps> = ({
  codeId,
  code,
  open,
  onClose,
}) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const append = useAppendDiscountAudience(codeId);

  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  const unresolved = result?.unresolved_rows ?? [];

  const close = () => {
    // Mid-upload the request is still running; closing would hide where its rows went.
    if (append.isPending) return;
    onClose();
    setFile(null);
    setResult(null);
    setError(null);
  };

  const submit = async () => {
    if (!file) return;
    setError(null);
    try {
      setResult(await append.mutateAsync(file));
    } catch (failure) {
      // A refused file (unreadable, or the code is open to everyone) is explained here.
      setError(getMessage(failure) ?? tMessages('errors.default'));
    }
  };

  const reason = (value: string) =>
    KNOWN_REASONS.includes(value) ? t(`gift-card.discount.upload.reason.${value}`) : value;

  const downloadUnresolved = () =>
    downloadCsv(`discount-audience-unresolved-${code}.csv`, [
      ['row_number', 'user_uuid', 'phone_number', 'reason'],
      ...unresolved.map((row) => [row.row_number, row.user_uuid, row.phone_number, row.reason]),
    ]);

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth={unresolved.length ? 'md' : 'sm'}>
      <DialogTitle>{t('gift-card.discount.upload.title')}</DialogTitle>

      {result ? (
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }} aria-live="polite">
            <Stack direction="row" spacing={2}>
              <Count
                label={t('gift-card.discount.upload.added')}
                value={result.added_count}
                color="success.main"
              />
              <Count
                label={t('gift-card.discount.upload.duplicates')}
                value={result.skipped_duplicate_count}
              />
              <Count
                label={t('gift-card.discount.upload.unresolved')}
                value={unresolved.length}
                color={unresolved.length ? 'warning.main' : undefined}
              />
            </Stack>

            {unresolved.length ? (
              <>
                <Alert
                  severity="warning"
                  action={
                    <Button
                      color="inherit"
                      size="small"
                      startIcon={<Download size={16} />}
                      onClick={downloadUnresolved}
                    >
                      {t('gift-card.discount.upload.download-unresolved')}
                    </Button>
                  }
                >
                  {t('gift-card.discount.upload.unresolved-help', {
                    count: fNumber(unresolved.length),
                  })}
                </Alert>
                <Scrollbar sx={{ maxHeight: 320 }}>
                  <Table size="small" stickyHeader className="ss02">
                    <TableHead>
                      <TableRow>
                        <TableCell width={72}>{t('gift-card.discount.upload.row')}</TableCell>
                        <TableCell>user_uuid</TableCell>
                        <TableCell>phone_number</TableCell>
                        <TableCell>{t('gift-card.discount.upload.reason-title')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {unresolved.map((row) => (
                        <TableRow key={row.row_number}>
                          <TableCell>{fNumber(row.row_number)}</TableCell>
                          <TableCell dir="ltr" sx={{ textAlign: 'start', wordBreak: 'break-all' }}>
                            {row.user_uuid || '-'}
                          </TableCell>
                          <TableCell dir="ltr" sx={{ textAlign: 'start' }}>
                            {row.phone_number || '-'}
                          </TableCell>
                          <TableCell>{reason(row.reason)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Scrollbar>
              </>
            ) : (
              <Alert severity="success">{t('gift-card.discount.upload.all-resolved')}</Alert>
            )}
          </Stack>
        </DialogContent>
      ) : (
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {file ? (
              // The shared preview draws any single file as an image, which a CSV is not.
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  p: 1.5,
                  alignItems: 'center',
                  borderRadius: 1.5,
                  border: 1,
                  borderColor: 'divider',
                }}
              >
                <FileSpreadsheet size={22} aria-hidden />
                <Stack sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="subtitle2" noWrap dir="ltr" sx={{ textAlign: 'start' }}>
                    {file.name}
                  </Typography>
                  <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
                    {fData(file.size)}
                  </Typography>
                </Stack>
                <Tooltip title={t('gift-card.discount.upload.remove-file')}>
                  <IconButton
                    size="small"
                    aria-label={t('gift-card.discount.upload.remove-file')}
                    disabled={append.isPending}
                    onClick={() => setFile(null)}
                  >
                    <X size={18} />
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : (
              <Upload
                accept={{ 'text/csv': ['.csv'] }}
                multiple={false}
                onDrop={(files) => {
                  setFile(files[0] ?? null);
                  setError(null);
                }}
                helperText={t('gift-card.discount.upload.help')}
              />
            )}
            <Button
              size="small"
              variant="text"
              startIcon={<Download size={16} />}
              sx={{ alignSelf: 'flex-start' }}
              onClick={downloadAudienceSample}
            >
              {t('gift-card.discount.upload.sample')}
            </Button>
            {error && (
              <Alert severity="error" role="alert">
                {error}
              </Alert>
            )}
          </Stack>
        </DialogContent>
      )}

      <DialogActions>
        {result ? (
          <>
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => {
                setResult(null);
                setFile(null);
              }}
            >
              {t('gift-card.discount.upload.another')}
            </Button>
            <Button variant="contained" onClick={close}>
              {t('gift-card.discount.upload.done')}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outlined" color="inherit" disabled={append.isPending} onClick={close}>
              {t('gift-card.actions.cancel')}
            </Button>
            <Button
              variant="contained"
              startIcon={<UploadIcon size={16} />}
              disabled={!file}
              loading={append.isPending}
              onClick={() => void submit()}
            >
              {t('gift-card.discount.upload.submit')}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};
