import type { FC } from 'react';
import type { UploadProps } from '../types';

import { useDropzone } from 'react-dropzone';
import { mergeClasses } from 'minimal-shared/utils';

import { UploadArea } from './styles';
import { Iconify } from '../../iconify';
import { uploadClasses } from '../classes';
import { useDropzoneErrorMessage } from '../use-dropzone-error-message';

// ----------------------------------------------------------------------

export const UploadBox: FC<UploadProps> = ({
  sx,
  error,
  disabled,
  className,
  placeholder,
  ...dropzoneOptions
}) => {
  const dropzoneProps = { disabled, ...dropzoneOptions };
  const getErrorMessage = useDropzoneErrorMessage(dropzoneProps);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    getErrorMessage,
    ...dropzoneProps,
  });

  const hasError = isDragReject || !!error;

  return (
    <UploadArea
      {...getRootProps()}
      className={mergeClasses([uploadClasses.box, className], {
        [uploadClasses.state.dragActive]: isDragActive,
        [uploadClasses.state.disabled]: disabled,
        [uploadClasses.state.error]: hasError,
      })}
      sx={sx}
    >
      <input {...getInputProps()} />
      {placeholder ?? <Iconify icon="eva:cloud-upload-fill" width={28} />}
    </UploadArea>
  );
};
