import type { Theme, SxProps } from '@mui/material/styles';

import { m } from 'framer-motion';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { varBounce, MotionContainer } from 'src/components/animate';

// ----------------------------------------------------------------------

export type RoleBasedGuardProp = {
  sx?: SxProps<Theme>;
  currentRoles: string[];
  hasContent?: boolean;
  allowedRoles: string | string[];
  children: React.ReactNode;
};

export const RoleBasedGuard: React.FC<RoleBasedGuardProp> = (props) => {
  const { sx, children, hasContent, currentRoles, allowedRoles } = props;

  const permissionDeniedUI = () => (
    <Container
      component={MotionContainer}
      sx={[{ textAlign: 'center' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <m.div variants={varBounce('in')}>
        <Typography variant="h3" sx={{ mb: 2 }}>
          Permission denied
        </Typography>
      </m.div>

      <m.div variants={varBounce('in')}>
        <Typography sx={{ color: 'text.secondary' }}>
          You do not have permission to access this page.
        </Typography>
      </m.div>

      <m.div variants={varBounce('in')}>
        {/* <ForbiddenIllustration sx={{ my: { xs: 5, sm: 10 } }} /> */}
      </m.div>
    </Container>
  );

  const allowed = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const hasAccess = currentRoles.some((r) => allowed.includes(r));

  if (!hasAccess) {
    return hasContent ? <>{permissionDeniedUI}</> : null;
  }

  return <>{children}</>;
};
