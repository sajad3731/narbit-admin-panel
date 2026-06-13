import type { IconButtonProps } from '@mui/material/IconButton';

import { useState } from 'react';
import { m } from 'framer-motion';
import { User, LogOut } from 'lucide-react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { varTap, varHover, transitionTap } from 'src/components/animate';

import { useAuthContext } from 'src/auth/context/use-auth-context';

// ----------------------------------------------------------------------

export type AccountDrawerProps = IconButtonProps & {
  data?: {
    label: string;
    href: string;
    icon?: React.ReactNode;
    info?: React.ReactNode;
  }[];
};

export function AccountDrawer({ data = [], sx, ...other }: AccountDrawerProps) {
  const [anchorEl, setAnchorEl] = useState<(EventTarget & HTMLButtonElement) | null>(null);

  const { logout, user } = useAuthContext();

  const { t } = useTranslate('layout');

  const handleClick: IconButtonProps['onClick'] = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <IconButton
        component={m.button}
        whileTap={varTap(0.96)}
        whileHover={varHover(1.04)}
        transition={transitionTap()}
        aria-label="Notifications button"
        onClick={handleClick}
        sx={sx}
        {...other}
      >
        <User />
      </IconButton>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
      >
        <Stack
          direction={{
            xs: 'column',
            sm: 'row-reverse',
          }}
          sx={{
            gap: { xs: 1, sm: 3 },
            p: { xs: 1, sm: 2 },
            alignItems: 'center',
            justifyContent: 'space-between',
            minWidth: { xs: 320, sm: 373 },
          }}
        >
          <Stack
            direction="row-reverse"
            sx={{
              alignItems: 'center',
              columnGap: 1,
            }}
          >
            <User />
            <Stack
              direction="column"
              sx={{
                rowGap: 0.5,
                alignItems: 'end',
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                {user?.name}
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontSize: 12,
                }}
              >
                {user?.email}
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontSize: 12,
                }}
              >
                company name placeholder
              </Typography>
            </Stack>
          </Stack>
          <Button
            variant="outlined"
            startIcon={<LogOut />}
            sx={{
              width: { xs: '100%', sm: 'auto' },
              px: 2,
              py: 1,
            }}
            onClick={logout}
          >
            {t('header.logout')}
          </Button>
        </Stack>
      </Popover>
    </>
  );
}
