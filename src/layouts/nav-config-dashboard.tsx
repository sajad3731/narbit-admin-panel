import type { NavSectionProps } from 'src/components/nav-section';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { SvgColor } from 'src/components/svg-color';

import { OTC_READ_ROLES } from 'src/auth/roles';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />
);

const ICONS = {
  job: icon('ic-job'),
  blog: icon('ic-blog'),
  chat: icon('ic-chat'),
  mail: icon('ic-mail'),
  user: icon('ic-user'),
  file: icon('ic-file'),
  lock: icon('ic-lock'),
  tour: icon('ic-tour'),
  order: icon('ic-order'),
  label: icon('ic-label'),
  blank: icon('ic-blank'),
  kanban: icon('ic-kanban'),
  folder: icon('ic-folder'),
  course: icon('ic-course'),
  params: icon('ic-params'),
  banking: icon('ic-banking'),
  booking: icon('ic-booking'),
  invoice: icon('ic-invoice'),
  product: icon('ic-product'),
  calendar: icon('ic-calendar'),
  disabled: icon('ic-disabled'),
  external: icon('ic-external'),
  subpaths: icon('ic-subpaths'),
  menuItem: icon('ic-menu-item'),
  ecommerce: icon('ic-ecommerce'),
  analytics: icon('ic-analytics'),
  dashboard: icon('ic-dashboard'),
};

// ----------------------------------------------------------------------

/**
 * Input nav data is an array of navigation section items used to define the structure and content of a navigation bar.
 * Each section contains a subheader and an array of items, which can include nested children items.
 *
 * Each item can have the following properties:
 * - `title`: The title of the navigation item.
 * - `path`: The URL path the item links to.
 * - `icon`: An optional icon component to display alongside the title.
 * - `info`: Optional additional information to display, such as a label.
 * - `allowedRoles`: An optional array of roles that are allowed to see the item.
 * - `caption`: An optional caption to display below the title.
 * - `children`: An optional array of nested navigation items.
 * - `disabled`: An optional boolean to disable the item.
 * - `deepMatch`: An optional boolean to indicate if the item should match subpaths.
 */
export const navData: NavSectionProps['data'] = [
  /**
   * Inventory management
   */
  {
    subheader: 'مدیریت موجودی',
    items: [
      {
        title: 'مدیریت موجودی',
        path: paths.inventory.root,
        icon: ICONS.banking,
        allowedRoles: [...OTC_READ_ROLES],
        deepMatch: true,
        children: [
          { title: 'داشبورد', path: paths.inventory.root },
          { title: 'حرکت‌ها', path: paths.inventory.movements },
          { title: 'تنظیمات', path: paths.inventory.configs.root },
          { title: 'هشدارها', path: paths.inventory.alerts },
          { title: 'گزارش‌ها', path: paths.inventory.reports },
        ],
      },
      {
        title: 'OTC',
        path: paths.otc.root,
        icon: ICONS.invoice,
        allowedRoles: [...OTC_READ_ROLES],
        deepMatch: true,
        children: [{ title: 'تسویه‌ها', path: paths.otc.settlements }],
      },
    ],
  },
  /**
   * Overview
   */
  {
    subheader: 'Overview',
    items: [
      { title: 'App', path: '', icon: ICONS.dashboard },
      { title: 'Ecommerce', path: '', icon: ICONS.ecommerce },
      { title: 'Analytics', path: '', icon: ICONS.analytics },
      { title: 'Banking', path: '', icon: ICONS.banking },
      { title: 'Booking', path: '', icon: ICONS.booking },
      { title: 'File', path: '', icon: ICONS.file },
      { title: 'Course', path: '', icon: ICONS.course },
    ],
  },
  /**
   * Management
   */
  {
    subheader: 'Management',
    items: [
      {
        title: 'User',
        path: '',
        icon: ICONS.user,
        children: [
          { title: 'Profile', path: '' },
          { title: 'Cards', path: '' },
          { title: 'List', path: '' },
          { title: 'Create', path: '' },
          { title: 'Edit', path: '' },
          { title: 'Account', path: '', deepMatch: true },
        ],
      },
      {
        title: 'Product',
        path: '',
        icon: ICONS.product,
        children: [
          { title: 'List', path: '' },
          { title: 'Details', path: '' },
          { title: 'Create', path: '' },
          { title: 'Edit', path: '' },
        ],
      },
      {
        title: 'Order',
        path: '',
        icon: ICONS.order,
        children: [
          { title: 'List', path: '' },
          { title: 'Details', path: '' },
        ],
      },
      {
        title: 'Invoice',
        path: '',
        icon: ICONS.invoice,
        children: [
          { title: 'List', path: '' },
          { title: 'Details', path: '' },
          { title: 'Create', path: '' },
          { title: 'Edit', path: '' },
        ],
      },
      {
        title: 'Blog',
        path: '',
        icon: ICONS.blog,
        children: [
          { title: 'List', path: '' },
          { title: 'Details', path: '' },
          { title: 'Create', path: '' },
          { title: 'Edit', path: '' },
        ],
      },
      {
        title: 'Job',
        path: '',
        icon: ICONS.job,
        children: [
          { title: 'List', path: '' },
          { title: 'Details', path: '' },
          { title: 'Create', path: '' },
          { title: 'Edit', path: '' },
        ],
      },
      {
        title: 'Tour',
        path: '',
        icon: ICONS.tour,
        children: [
          { title: 'List', path: '' },
          { title: 'Details', path: '' },
          { title: 'Create', path: '' },
          { title: 'Edit', path: '' },
        ],
      },
      { title: 'File manager', path: '', icon: ICONS.folder },
      {
        title: 'Mail',
        path: '',
        icon: ICONS.mail,
        info: (
          <Label color="error" variant="inverted">
            +32
          </Label>
        ),
      },
      { title: 'Chat', path: '', icon: ICONS.chat },
      { title: 'Calendar', path: '', icon: ICONS.calendar },
      { title: 'Kanban', path: '', icon: ICONS.kanban },
    ],
  },
  /**
   * Item state
   */
  {
    subheader: 'Misc',
    items: [
      {
        /**
         * Permissions can be set for each item by using the `allowedRoles` property.
         * - If `allowedRoles` is not set (default), all roles can see the item.
         * - If `allowedRoles` is an empty array `[]`, no one can see the item.
         * - If `allowedRoles` contains specific roles, only those roles can see the item.
         *
         * Examples:
         * - `allowedRoles: ['user']` - only users with the 'user' role can see this item.
         * - `allowedRoles: ['admin']` - only users with the 'admin' role can see this item.
         * - `allowedRoles: ['admin', 'manager']` - only users with the 'admin' or 'manager' roles can see this item.
         *
         * Combine with the `checkPermissions` prop to build conditional expressions.
         * Example usage can be found in: src/sections/_examples/extra/navigation-bar-view/nav-vertical.{jsx | tsx}
         */
        title: 'Permission',
        path: '',
        icon: ICONS.lock,
        allowedRoles: ['admin', 'manager'],
        caption: 'Only admin can see this item.',
      },
      {
        title: 'Level',
        path: '#/dashboard/menu-level',
        icon: ICONS.menuItem,
        children: [
          {
            title: 'Level 1a',
            path: '#/dashboard/menu-level/1a',
            children: [
              { title: 'Level 2a', path: '#/dashboard/menu-level/1a/2a' },
              {
                title: 'Level 2b',
                path: '#/dashboard/menu-level/1a/2b',
                children: [
                  {
                    title: 'Level 3a',
                    path: '#/dashboard/menu-level/1a/2b/3a',
                  },
                  {
                    title: 'Level 3b',
                    path: '#/dashboard/menu-level/1a/2b/3b',
                  },
                ],
              },
            ],
          },
          { title: 'Level 1b', path: '#/dashboard/menu-level/1b' },
        ],
      },
      {
        title: 'Disabled',
        path: '#disabled',
        icon: ICONS.disabled,
        disabled: true,
      },
      {
        title: 'Label',
        path: '#label',
        icon: ICONS.label,
        info: (
          <Label
            color="info"
            variant="inverted"
            startIcon={<Iconify icon="solar:bell-bing-bold-duotone" />}
          >
            NEW
          </Label>
        ),
      },
      {
        title: 'Caption',
        path: '#caption',
        icon: ICONS.menuItem,
        caption:
          'Quisque malesuada placerat nisl. In hac habitasse platea dictumst. Cras id dui. Pellentesque commodo eros a enim. Morbi mollis tellus ac sapien.',
      },
      {
        title: 'Params',
        path: '/dashboard/params?id=e99f09a7-dd88-49d5-b1c8-1daf80c2d7b1',
        icon: ICONS.params,
      },
      {
        title: 'Subpaths',
        path: '/dashboard/subpaths',
        icon: ICONS.subpaths,
        deepMatch: true,
      },
      {
        title: 'External link',
        path: 'https://www.google.com/',
        icon: ICONS.external,
        info: <Iconify width={18} icon="eva:external-link-fill" />,
      },
      { title: 'Blank', path: '', icon: ICONS.blank },
    ],
  },
];
