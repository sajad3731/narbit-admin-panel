import type { Domain } from '@/auth/roles';
import type { Permission } from '@/auth/permissions.generated';
import type { ButtonBaseProps } from '@mui/material/ButtonBase';
import type { SxProps, Theme } from '@mui/material/styles';

// ----------------------------------------------------------------------

/**
 * Item
 */
export type NavItemStateProps = {
  open?: boolean;
  active?: boolean;
};

export type NavItemOptionsProps = {
  subItem?: boolean;
  hasChild?: boolean;
  externalLink?: boolean;
};

export type NavItemDataProps = {
  disabled?: boolean;
  path: string;
  title: string;
  icon?: string | React.ReactNode;
  deepMatch?: boolean;
  /** Domain required to see this item. Filtered out by UseNavData when absent. */
  domain?: Domain;
  /** Specific endpoint permission required to see this item. Preferred over `domain`. */
  perm?: Permission;
  children?: {
    subheader?: string;
    items: { title: string; path: string; domain?: Domain; perm?: Permission }[];
  }[];
};

export type NavItemProps = ButtonBaseProps &
  NavItemDataProps &
  NavItemStateProps &
  NavItemOptionsProps;

/**
 * List
 */
export type NavListProps = React.ComponentProps<'li'> & {
  sx?: SxProps<Theme>;
  data: NavItemDataProps;
};

export type NavSubListProps = React.ComponentProps<'li'> & {
  sx?: SxProps<Theme>;
  subheader: string;
  data: NavItemDataProps[];
};

/**
 * Main
 */
export type NavMainProps = {
  sx?: SxProps<Theme>;
  data: NavItemDataProps[];
};
