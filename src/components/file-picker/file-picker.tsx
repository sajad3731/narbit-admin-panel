import type { FC } from 'react';
import type { MappedContentFile } from 'src/domains/content/content-files/mappers/search-content-files.mapper';

import { useState } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';

import {
  Box,
  Grid,
  Stack,
  Dialog,
  Button,
  TextField,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  FormHelperText,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useContentFile } from 'src/domains/content/content-files/hooks/useContentFile';
import { useSearchContentFiles } from 'src/domains/content/content-files/hooks/useSearchContentFiles';

// ----------------------------------------------------------------------

export interface FilePickerProps {
  value?: string | null;
  onChange: (id: string | null) => void;
  label?: string;
  error?: boolean;
  helperText?: React.ReactNode;
  disabled?: boolean;
}

export const FilePicker: FC<FilePickerProps> = ({
  value,
  onChange,
  label,
  error,
  helperText,
  disabled,
}) => {
  const { t } = useTranslate('common');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');

  const { data: currentFile } = useContentFile(value ?? null);
  const { data, isFetching } = useSearchContentFiles(
    {
      page: 0,
      rowsPerPage: 24,
      mimeType: search ? search : undefined,
      includeDeleted: false,
    },
    { query: { enabled: pickerOpen } }
  );

  const rows = data?.rows ?? [];

  return (
    <Box>
      {label && (
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          {label}
        </Typography>
      )}
      <Box
        sx={{
          p: 2,
          border: '1px dashed',
          borderColor: error ? 'error.main' : 'divider',
          borderRadius: 1,
          minHeight: 120,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        {currentFile ? (
          <>
            <Box
              sx={{
                width: 80,
                height: 80,
                bgcolor: 'background.neutral',
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {currentFile.url ? (
                <img
                  src={currentFile.url}
                  alt={currentFile.altText ?? currentFile.fileName}
                  style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                />
              ) : (
                <ImageIcon size={32} />
              )}
            </Box>
            <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" noWrap>
                {currentFile.fileName}
              </Typography>
              <Typography
                variant="caption"
                noWrap
                sx={{
                  color: 'text.secondary',
                }}
              >
                {currentFile.altText ?? '-'}
              </Typography>
            </Stack>
          </>
        ) : (
          <Stack
            sx={{
              alignItems: 'center',
              flex: 1,
            }}
          >
            <ImageIcon size={32} />
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
              }}
            >
              {t('content.file.select-file')}
            </Typography>
          </Stack>
        )}
        <Stack spacing={1}>
          <Button
            variant="outlined"
            size="small"
            disabled={disabled}
            onClick={() => setPickerOpen(true)}
          >
            {t('content.file.select-file')}
          </Button>
          {currentFile && (
            <Button
              variant="text"
              size="small"
              color="error"
              disabled={disabled}
              onClick={() => onChange(null)}
            >
              {t('content.file.clear')}
            </Button>
          )}
        </Stack>
      </Box>
      {helperText && (
        <FormHelperText error={error} sx={{ mx: 1.5 }}>
          {helperText}
        </FormHelperText>
      )}
      <Dialog open={pickerOpen} onClose={() => setPickerOpen(false)} fullWidth maxWidth="md">
        <DialogTitle
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          {t('content.file.select-file')}
          <IconButton size="small" onClick={() => setPickerOpen(false)}>
            <X />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            fullWidth
            size="small"
            placeholder={t('content.file.mime-type')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearch('')}>
                      <X size={16} />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
              },
            }}
            sx={{ mb: 2 }}
          />
          {isFetching ? (
            <Typography variant="body2">{t('upload')}</Typography>
          ) : rows.length === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                }}
              >
                {t('content.file.no-files')}
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {rows.map((file: MappedContentFile) => {
                const selected = value === file.id;
                return (
                  <Grid size={{ xs: 6, sm: 4, md: 3 }} key={file.id}>
                    <Box
                      onClick={() => {
                        onChange(file.id);
                        setPickerOpen(false);
                      }}
                      sx={{
                        cursor: 'pointer',
                        border: '2px solid',
                        borderColor: selected ? 'primary.main' : 'transparent',
                        borderRadius: 1,
                        p: 1,
                        '&:hover': { borderColor: 'primary.light' },
                      }}
                    >
                      <Box
                        sx={{
                          width: '100%',
                          height: 100,
                          bgcolor: 'background.neutral',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          borderRadius: 0.5,
                        }}
                      >
                        {file.url ? (
                          <img
                            src={file.url}
                            alt={file.altText ?? file.fileName}
                            style={{
                              maxWidth: '100%',
                              maxHeight: '100%',
                              objectFit: 'contain',
                            }}
                          />
                        ) : (
                          <ImageIcon size={32} />
                        )}
                      </Box>
                      <Typography variant="caption" noWrap sx={{ display: 'block', mt: 0.5 }}>
                        {file.fileName}
                      </Typography>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPickerOpen(false)}>{t('cancel')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
