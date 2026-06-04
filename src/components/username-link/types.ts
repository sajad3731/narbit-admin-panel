import type { TypographyProps } from '@mui/material';

export interface UsernameLinkProps {
  id?: string | null;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  typographyProps?: TypographyProps;
  tooltip?: boolean;
}
