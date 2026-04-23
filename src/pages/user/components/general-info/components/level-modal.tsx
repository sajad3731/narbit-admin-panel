import type { FC } from 'react';
import type { DialogProps } from '@mui/material';
import type { LevelFormSchemaType } from './schema';
import type { MappedUser } from 'src/domains/users/mappers/user.mapper';

import { useForm } from 'react-hook-form';
import { CloudUpload } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Stack,
  Dialog,
  Button,
  Typography,
  DialogTitle,
  DialogActions,
  DialogContent,
  DialogContentText,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { KYCLevelType } from 'src/api/generated/api';

import { Form, Field } from 'src/components/hook-form';
import { ShowSelectedFile } from 'src/components/show-selected-file';

import { levelFormSchema, levelDefaultValues } from './schema';

interface LevelModalProps extends DialogProps {
  userLevel?: MappedUser['level'] | null;
}

export const LevelModal: FC<LevelModalProps> = ({ userLevel, ...props }) => {
  const { t } = useTranslate('common');

  const methods = useForm<LevelFormSchemaType>({
    resolver: zodResolver(levelFormSchema),
    defaultValues: levelDefaultValues,
  });

  const selectedFile = methods.watch('file');

  console.log('selectedFile: ', selectedFile);

  const { handleSubmit } = methods;

  const onSubmit = (e: LevelFormSchemaType) => {
    if (props.onClose) {
      props.onClose(e ?? {}, 'escapeKeyDown');
    }
  };

  return (
    <Dialog
      {...props}
      slotProps={{
        paper: { sx: { minWidth: { sm: 480 } } },
      }}
    >
      <DialogTitle>{t('change-level')}</DialogTitle>
      <DialogContent sx={{ paddingTop: '10px !important' }}>
        <DialogContentText variant="caption" sx={{ mb: 2 }}>
          {t('user-current-level')}: {t(`kyc-level.${userLevel?.toLowerCase()}`) || '-'}
        </DialogContentText>
        <Form methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <Stack direction="column" rowGap={2}>
            <Field.Select
              name="level"
              label={t('change-level-to')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {Object.values(KYCLevelType).map((item, index) => (
                <option key={`latest mock select - ${item + index}`} value={item}>
                  {t(`kyc-level.${item.toLowerCase()}`)}
                </option>
              ))}
            </Field.Select>
            <Field.Text name="description" label={t('description')} rows={3} multiline />
            <Field.UploadBox
              sx={{
                width: '100%',
                height: 106,
              }}
              placeholder={
                <Stack direction="column" alignItems="center" justifyContent="center" gap={0.5}>
                  <CloudUpload />
                  <Typography variant="button">{t('upload-file')}</Typography>
                </Stack>
              }
              name="file"
              // onDelete={() => methods.setValue('file', null, { shouldValidate: true })}
            />
            {selectedFile && (
              <ShowSelectedFile
                name={(selectedFile as File).name}
                size={(selectedFile as File).size}
                onDelete={() => {
                  methods.resetField('file');
                }}
              />
            )}
          </Stack>
        </Form>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" alignItems="center" justifyContent="end" gap={1.5}>
          <Button
            variant="outlined"
            onClick={(e) => props.onClose && props.onClose(e, 'escapeKeyDown')}
          >
            {t('cancel')}
          </Button>
          <Button
            variant="contained"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              handleSubmit(onSubmit);
            }}
          >
            {t('confirm')}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
