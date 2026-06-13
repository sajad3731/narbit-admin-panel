import { useMemo, type FC } from 'react';
import type { UsernameLinkProps } from './types';

import { Tooltip, Typography } from '@mui/material';

import { RouterLink } from 'src/routes/components';
import { paths } from 'src/routes/paths';
import { fullNameCreator } from 'src/utils/format-name';

export const UsernameLink: FC<UsernameLinkProps> = ({
  id,
  username,
  firstName,
  lastName,
  typographyProps,
  tooltip,
}) => {
  const name = useMemo(() => {
    if (username) {
      return username;
    } else if (firstName || lastName) {
      return fullNameCreator(firstName, lastName);
    } else {
      return null;
    }
  }, [firstName, lastName, username]);

  if (!name) return <Typography variant="body2">-</Typography>;

  const enhancedHref = id ? paths.users.details.replace(':id', id) : null;

  const renderName = () => (
    <Typography
      variant="body2"
      noWrap
      {...typographyProps}
      sx={[
        {
          maxWidth: tooltip ? 70 : undefined,
          textDecoration: 'none',
          color: 'inherit',
        },
        ...(typographyProps?.sx
          ? Array.isArray(typographyProps.sx)
            ? typographyProps.sx
            : [typographyProps.sx]
          : []),
      ]}
    >
      {name}
    </Typography>
  );

  if (tooltip) {
    if (!enhancedHref) {
      return <Tooltip title={name}>{renderName()}</Tooltip>;
    }
    return (
      <RouterLink
        style={{
          textDecoration: 'none',
          color: 'inherit',
        }}
        href={enhancedHref}
      >
        <Tooltip title={name}>{renderName()}</Tooltip>
      </RouterLink>
    );
  } else {
    if (!enhancedHref) {
      return <>{renderName()}</>;
    }
    return (
      <RouterLink
        href={enhancedHref}
        style={{
          textDecoration: 'none',
          color: 'inherit',
        }}
      >
        {renderName()}
      </RouterLink>
    );
  }
};
