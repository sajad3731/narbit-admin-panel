import type { IconButtonProps } from '@mui/material/IconButton';
import type { NotificationItemProps } from './notification-item';

import { useState } from 'react';
import { m } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useBoolean } from 'minimal-shared/hooks';

import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';

import { varTap, varHover, transitionTap } from 'src/components/animate';

// ----------------------------------------------------------------------

export type NotificationsDrawerProps = IconButtonProps & {
  data?: NotificationItemProps['notification'][];
};

export function NotificationsDrawer({ data = [], sx, ...other }: NotificationsDrawerProps) {
  const { onTrue: onOpen } = useBoolean();

  const [notifications] = useState(data);

  const totalUnRead = notifications.filter((item) => item.isUnRead === true).length;

  return (
    <IconButton
      component={m.button}
      whileTap={varTap(0.96)}
      whileHover={varHover(1.04)}
      transition={transitionTap()}
      aria-label="Notifications button"
      onClick={onOpen}
      sx={sx}
      {...other}
      disabled
    >
      <Badge
        anchorOrigin={{ horizontal: 'left' }}
        variant="dot"
        badgeContent={totalUnRead}
        color="error"
        invisible
      >
        <Bell />
      </Badge>
    </IconButton>
  );
}
