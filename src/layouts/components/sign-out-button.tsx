import type { ButtonProps } from '@mui/material/Button';

import { useCallback } from 'react';

import Button from '@mui/material/Button';

import { useRouter } from '@/routes/hooks';

import { useTranslate } from '@/locales';

import { toast } from '@/components/snackbar';

import { useAuthContext } from '@/auth/context/use-auth-context';

// ----------------------------------------------------------------------

type Props = ButtonProps & {
  onClose?: () => void;
};

export function SignOutButton({ onClose, sx, ...other }: Props) {
  const router = useRouter();
  const { t: m } = useTranslate('messages');

  const { checkUserSession } = useAuthContext();

  const handleLogout = useCallback(async () => {
    try {
      // await signOut();
      await checkUserSession?.();

      onClose?.();
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(m('errors.logout-failed'));
    }
  }, [checkUserSession, onClose, router, m]);

  return (
    <Button
      fullWidth
      variant="soft"
      size="large"
      color="error"
      onClick={handleLogout}
      sx={sx}
      {...other}
    >
      Logout
    </Button>
  );
}
