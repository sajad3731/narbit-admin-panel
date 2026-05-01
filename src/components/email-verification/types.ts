import type { StackProps } from '@mui/material/Stack';
import type { TypographyProps } from '@mui/material/Typography';
import type { MappedSearchUsers } from 'src/domains/user/mappers/search-users.mapper';

export interface EmailVerificationProps extends Pick<
  MappedSearchUsers,
  'email' | 'emailVerification'
> {
  stackProps?: StackProps;
  typographyProps?: TypographyProps;
}
