import type { StackProps } from '@mui/material';
import type { FC, MouseEventHandler } from 'react';

import { X, File } from 'lucide-react';

import { Stack, IconButton, Typography } from '@mui/material';

interface ShowSelectedFileProps extends StackProps, Pick<File, 'name' | 'size'> {
  icon?: any;
  onDelete?: MouseEventHandler<HTMLButtonElement> | undefined;
}

export const ShowSelectedFile: FC<ShowSelectedFileProps> = ({
  name,
  size,
  icon,
  onDelete,
  ...props
}) => (
  <Stack
    direction="row"
    sx={{
      alignItems: 'center',
      gap: 1,
      justifyContent: 'space-between',
      p: 1,
    }}
  >
    <Stack
      direction="row"
      {...props}
      sx={[
        {
          alignItems: 'center',
          gap: 1,
        },
        ...(props?.sx ? (Array.isArray(props.sx) ? props.sx : [props.sx]) : []),
      ]}
    >
      {icon ?? <File />}
      <Typography variant="body2">{name}</Typography>
      <Typography
        variant="caption"
        sx={{
          color: 'text.secondary',
        }}
      >
        ({size && (size / 1024).toFixed(1)} KB)
      </Typography>
    </Stack>
    {onDelete && (
      <IconButton onClick={onDelete}>
        <X size="14px" />
      </IconButton>
    )}
  </Stack>
);
