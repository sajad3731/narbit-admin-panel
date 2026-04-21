import type { StackProps } from '@mui/material/Stack';
import type { TypographyProps } from '@mui/material/Typography';
import type { MappedUsers } from 'src/domains/users/mappers/users.mapper';

export interface EmailVerificationProps extends Pick<MappedUsers, 'email' | 'emailVerification'> {
  stackProps?: StackProps;
  typographyProps?: TypographyProps;
}
