import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { MappedSearchKyc } from 'src/domains/kyc/mappers/search-kyc.mapper';

import dayjs from 'dayjs';
import { X } from 'lucide-react';
import jalaliday from 'jalaliday';

import {
  Box,
  Stack,
  Dialog,
  Divider,
  useTheme,
  IconButton,
  Typography,
  DialogTitle,
  DialogContent,
} from '@mui/material';

import { useTranslate } from 'src/locales';

dayjs.extend(jalaliday);

interface KycViewModalProps extends DialogProps {
  data: MappedSearchKyc & {
    label?: string | null;
    imageLabel?: string | null;
    imageUrl?: string | null;
  };
}

export const KycViewModal: FC<KycViewModalProps> = ({ data, ...props }) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  const { label, imageLabel, imageUrl, ...rowData } = data;

  const modalCloseHandler = (e: any) => {
    if (!props.onClose) return;
    props.onClose(e, 'escapeKeyDown');
  };

  return (
    <Dialog {...props} slotProps={{ paper: { sx: { minWidth: { sm: 375 } } } }} className="ss02">
      <DialogTitle sx={{ m: 0 }} fontSize="20px !important">
        {label}
        <IconButton
          aria-label="close"
          onClick={modalCloseHandler}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (tm) => tm.palette.grey[500],
          }}
        >
          <X />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <Stack direction="column" gap={0.5} justifyContent="center" alignItems="center" py={3}>
          <Typography variant="caption" color={theme.palette.grey[500]}>
            {t('full-name')}
          </Typography>
          <Typography variant="subtitle1">{rowData.fullName}</Typography>
        </Stack>
        <Divider />
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          divider={
            <Divider
              flexItem
              orientation="vertical"
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            />
          }
          py={3}
        >
          <Stack
            width="50%"
            direction="column"
            gap={0.5}
            justifyContent="center"
            alignItems="center"
          >
            <Typography variant="caption" color={theme.palette.grey[500]}>
              {t('request-date')}
            </Typography>
            <Typography variant="subtitle1">
              {rowData.requestDate &&
                dayjs(rowData.requestDate).calendar('jalali').format('YYYY/MM/DD')}
            </Typography>
          </Stack>
          <Stack
            width="50%"
            direction="column"
            gap={0.5}
            justifyContent="center"
            alignItems="center"
          >
            <Typography variant="caption" color={theme.palette.grey[500]}>
              {t('national-code')}
            </Typography>
            <Typography variant="subtitle1">{rowData.nationalCode || '-'}</Typography>
          </Stack>
        </Stack>
        <Divider />
        <Stack direction="column" gap={1} pt={3}>
          <Typography variant="subtitle1">{imageLabel}</Typography>
          <Box borderRadius={1} overflow="hidden" height={258} width={{ xs: 350, sm: 458 }}>
            {imageUrl && (
              <img
                src={imageUrl}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '8px',
                }}
              />
            )}
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
