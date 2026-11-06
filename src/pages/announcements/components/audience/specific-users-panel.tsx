import type { FC } from 'react';
import type {
  AudienceUploadResultDTO,
  AnnouncementAudienceUploadMode,
} from '@/domains/announcements/api/types';

import { toast } from 'sonner';
import { useMemo, useState } from 'react';
import { Grid2X2, Upload as UploadIcon } from 'lucide-react';

import {
  Tab,
  Tabs,
  Alert,
  Stack,
  Radio,
  Table,
  Button,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  TextField,
  RadioGroup,
  Typography,
  FormControlLabel,
} from '@mui/material';

import { downloadUsersTemplate } from '@/utils/ui';

import { useTranslate } from '@/locales';
// TODO(announcements-perm): uncomment before push
// import { PERM } from '@/auth/permissions.generated';
import { AnnouncementAudienceUploadMode as UploadMode } from '@/domains/announcements/api/types';
import { useUploadAudienceUsers } from '@/domains/announcements/hooks/useAnnouncementAudience';

import { Upload } from '@/components/upload';
import { ConfirmDialog } from '@/components/confirm-dialog';

import { Can } from '@/auth/guard';

import { pastedListToCsv } from '../../utils/audience-csv';
import { AudienceCard } from './audience-card';
import { AudienceUsersTable } from './audience-users-table';

// ----------------------------------------------------------------------

type Props = { announcementId: string; audienceCount: number | null };

/** SPECIFIC_USERS: upload a CSV or paste phones / UUIDs; APPEND or REPLACE. */
export const SpecificUsersPanel: FC<Props> = ({ announcementId, audienceCount }) => {
  const { t } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const upload = useUploadAudienceUsers();

  const [source, setSource] = useState<'file' | 'paste'>('file');
  const [file, setFile] = useState<File | null>(null);
  const [pasted, setPasted] = useState('');
  const [mode, setMode] = useState<AnnouncementAudienceUploadMode>(UploadMode.APPEND);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [result, setResult] = useState<AudienceUploadResultDTO | null>(null);

  const parsed = useMemo(() => pastedListToCsv(pasted), [pasted]);
  const ready = source === 'file' ? !!file : parsed.rows > 0;

  const submit = async () => {
    setConfirmReplace(false);
    const blob =
      source === 'file' && file ? file : new Blob([parsed.csv], { type: 'text/csv;charset=utf-8' });
    try {
      const response = await upload.mutateAsync({ id: announcementId, file: blob, mode });
      setResult(response);
      setFile(null);
      setPasted('');
      toast.success(tMessages('announcement.audience-uploaded', { count: response.added_count }));
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Stack spacing={2}>
      <Typography variant="body2" className="ss02">
        {t('announcement.audience.count', { count: audienceCount ?? 0 })}
      </Typography>

      <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentUploadAnnouncementAudienceUsers} */
      >
        <Tabs value={source} onChange={(_, next) => setSource(next)}>
          <Tab value="file" label={t('announcement.upload.file')} />
          <Tab value="paste" label={t('announcement.upload.paste')} />
        </Tabs>

        {source === 'file' ? (
          <Stack spacing={1}>
            <Upload
              value={file}
              accept={{ 'text/csv': ['.csv'] }}
              multiple={false}
              onDrop={(files) => setFile(files[0] ?? null)}
              onDelete={() => setFile(null)}
              helperText={t('announcement.upload.file-help')}
            />
            <Button
              size="small"
              variant="text"
              startIcon={<Grid2X2 size={16} />}
              sx={{ alignSelf: 'flex-start' }}
              onClick={() => {
                downloadUsersTemplate().catch(() =>
                  toast.error(t('campaign.template-download-failed'))
                );
              }}
            >
              {t('announcement.upload.template')}
            </Button>
          </Stack>
        ) : (
          <TextField
            multiline
            minRows={5}
            maxRows={12}
            fullWidth
            dir="ltr"
            label={t('announcement.upload.paste-label')}
            placeholder={'09121234567\n3f1c2a4e-5b6d-4e7f-8a9b-0c1d2e3f4a5b'}
            value={pasted}
            onChange={(event) => setPasted(event.target.value)}
            helperText={t('announcement.upload.paste-help', {
              rows: parsed.rows,
              phones: parsed.phones,
              uuids: parsed.uuids,
            })}
          />
        )}

        <RadioGroup
          row
          value={mode}
          onChange={(_, next) => setMode(next as AnnouncementAudienceUploadMode)}
          aria-label={t('announcement.upload.mode')}
        >
          <FormControlLabel
            value={UploadMode.APPEND}
            control={<Radio />}
            label={t('announcement.upload.APPEND')}
          />
          <FormControlLabel
            value={UploadMode.REPLACE}
            control={<Radio />}
            label={t('announcement.upload.REPLACE')}
          />
        </RadioGroup>

        <Button
          variant="contained"
          startIcon={<UploadIcon size={16} />}
          disabled={!ready}
          loading={upload.isPending}
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => (mode === UploadMode.REPLACE ? setConfirmReplace(true) : submit())}
        >
          {t('announcement.upload.submit')}
        </Button>
      </Can>

      {result && (
        <Alert
          severity={result.unresolved_rows.length ? 'warning' : 'success'}
          onClose={() => setResult(null)}
        >
          {t('announcement.upload.result', {
            added: result.added_count,
            total: result.audience_count,
            unresolved: result.unresolved_rows.length,
          })}
        </Alert>
      )}

      {result && result.unresolved_rows.length > 0 && (
        <AudienceCard title={t('announcement.upload.unresolved')}>
          <Table size="small" aria-label={t('announcement.upload.unresolved')}>
            <TableHead>
              <TableRow>
                <TableCell>{t('announcement.upload.row')}</TableCell>
                <TableCell>{t('phone-number')}</TableCell>
                <TableCell>{t('uuid')}</TableCell>
                <TableCell>{t('announcement.upload.reason')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {result.unresolved_rows.map((row) => (
                <TableRow key={row.row_number}>
                  <TableCell className="ss02">{row.row_number}</TableCell>
                  <TableCell dir="ltr" className="ss02">
                    {row.phone_number || '-'}
                  </TableCell>
                  <TableCell dir="ltr">{row.user_uuid || '-'}</TableCell>
                  <TableCell>
                    {t(`announcement.upload.reason-${row.reason}`, { defaultValue: row.reason })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AudienceCard>
      )}

      <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentSearchAnnouncementAudienceUsers} */
      >
        <AudienceCard
          title={t('announcement.audience.users')}
          meta={
            <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
              {t('announcement.audience.count', { count: audienceCount ?? 0 })}
            </Typography>
          }
        >
          <AudienceUsersTable announcementId={announcementId} />
        </AudienceCard>
      </Can>

      <ConfirmDialog
        open={confirmReplace}
        title={t('announcement.upload.replace-title')}
        content={t('announcement.upload.replace-content', { count: audienceCount ?? 0 })}
        action={
          <Button variant="contained" color="warning" loading={upload.isPending} onClick={submit}>
            {t('announcement.upload.REPLACE')}
          </Button>
        }
        onClose={() => setConfirmReplace(false)}
      />
    </Stack>
  );
};
