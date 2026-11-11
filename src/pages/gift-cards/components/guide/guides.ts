import type { FC } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { GuideId } from './types';

import {
  Eye,
  Hand,
  Star,
  Clock,
  Globe,
  Timer,
  Users,
  Filter,
  Search,
  Upload,
  History,
  Percent,
  Activity,
  BarChart3,
  KeyRound,
  ListOrdered,
  PackageCheck,
  ScissorsLineDashed,
  Tags,
  Target,
  TicketPercent,
  ToggleRight,
  TrendingUp,
  Undo2,
  CalendarRange,
  LayoutDashboard,
  MousePointerClick,
} from 'lucide-react';

import {
  OrderExit,
  OrderClaim,
  OrderCodes,
  OrderRecord,
  OrderPartial,
  OrderComplete,
} from './scenes/order';
import { QueueSla, QueueOpen, QueueFilters, QueueOverview } from './scenes/queue';
import { ReportsLive, ReportsRange, ReportsMargin, ReportsPerDay } from './scenes/reports';
import {
  DiscountFind,
  DiscountDetail,
  DiscountAudience,
  DiscountOverview,
} from './scenes/discount';
import {
  FormValue,
  FormBasics,
  FormWindow,
  FormAudience,
  FormConditions,
} from './scenes/discount-form';
import {
  CatalogueAmount,
  CatalogueRegion,
  CatalogueStatus,
  CataloguePlatform,
} from './scenes/catalogue';

// ----------------------------------------------------------------------

export type GuideStep = {
  /** Also the key of its copy: `gift-card.guide.<guide>.<key>.*`. */
  key: string;
  icon: LucideIcon;
  /** How many numbered points (`p1`…) the step has. */
  points: number;
  Scene: FC;
};

export const GUIDES: Record<GuideId, GuideStep[]> = {
  queue: [
    { key: 'overview', icon: ListOrdered, points: 3, Scene: QueueOverview },
    { key: 'sla', icon: Timer, points: 3, Scene: QueueSla },
    { key: 'filters', icon: Filter, points: 3, Scene: QueueFilters },
    { key: 'open', icon: MousePointerClick, points: 3, Scene: QueueOpen },
  ],
  order: [
    { key: 'claim', icon: Hand, points: 3, Scene: OrderClaim },
    { key: 'complete', icon: PackageCheck, points: 4, Scene: OrderComplete },
    { key: 'partial', icon: ScissorsLineDashed, points: 3, Scene: OrderPartial },
    { key: 'exit', icon: Undo2, points: 3, Scene: OrderExit },
    { key: 'codes', icon: Eye, points: 3, Scene: OrderCodes },
    { key: 'record', icon: History, points: 3, Scene: OrderRecord },
  ],
  catalogue: [
    { key: 'platform', icon: Star, points: 4, Scene: CataloguePlatform },
    { key: 'region', icon: Globe, points: 3, Scene: CatalogueRegion },
    { key: 'amount', icon: Tags, points: 3, Scene: CatalogueAmount },
    { key: 'status', icon: ToggleRight, points: 3, Scene: CatalogueStatus },
  ],
  reports: [
    { key: 'live', icon: Activity, points: 3, Scene: ReportsLive },
    { key: 'range', icon: CalendarRange, points: 4, Scene: ReportsRange },
    { key: 'per-day', icon: BarChart3, points: 3, Scene: ReportsPerDay },
    { key: 'margin', icon: TrendingUp, points: 4, Scene: ReportsMargin },
  ],
  discount: [
    { key: 'overview', icon: TicketPercent, points: 4, Scene: DiscountOverview },
    { key: 'find', icon: Search, points: 3, Scene: DiscountFind },
    { key: 'detail', icon: LayoutDashboard, points: 4, Scene: DiscountDetail },
    { key: 'audience', icon: Upload, points: 4, Scene: DiscountAudience },
  ],
  'discount-form': [
    { key: 'basics', icon: KeyRound, points: 4, Scene: FormBasics },
    { key: 'value', icon: Percent, points: 4, Scene: FormValue },
    { key: 'window', icon: Clock, points: 4, Scene: FormWindow },
    { key: 'conditions', icon: Target, points: 3, Scene: FormConditions },
    { key: 'audience', icon: Users, points: 3, Scene: FormAudience },
  ],
};
