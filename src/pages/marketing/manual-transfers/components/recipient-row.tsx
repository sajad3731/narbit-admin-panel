import type { FC, ReactNode } from 'react';

import { Stack, Typography } from '@mui/material';

// ----------------------------------------------------------------------

interface RecipientRowProps {
  fullName: string;
  phoneNumber?: string | null;
  /** Sits at the row's far end — a remove button in the review, a link in the details. */
  action?: ReactNode;
}

// ----------------------------------------------------------------------

/** One recipient, the way the review and the details dialogs list them. */
export const RecipientRow: FC<RecipientRowProps> = ({ fullName, phoneNumber, action }) => (
  <Stack
    direction="row"
    sx={{
      minHeight: 80,
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 2,
      borderBottom: '1px dashed',
      borderColor: 'divider',
    }}
  >
    <Stack sx={{ gap: 1, minWidth: 0 }}>
      <Typography variant="subtitle2" noWrap>
        {fullName}
      </Typography>
      <Typography variant="body2" noWrap className="ss02">
        {phoneNumber || '-'}
      </Typography>
    </Stack>
    {action}
  </Stack>
);
