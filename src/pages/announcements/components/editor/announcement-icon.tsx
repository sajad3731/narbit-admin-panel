import type { FC } from 'react';
import type { LucideIcon } from 'lucide-react';

import {
  X,
  Bell,
  Gift,
  Info,
  Check,
  Shield,
  Wallet,
  Headset,
  Megaphone,
  IdCard,
  ArrowDownToLine,
  ArrowUpFromLine,
  TriangleAlert,
} from 'lucide-react';

// ----------------------------------------------------------------------
// Glyphs for the admin preview only. Which keys exist comes from the catalog;
// a key without a glyph here still works and shows the fallback.

const GLYPHS: Record<string, LucideIcon> = {
  INFO: Info,
  CHECK: Check,
  WARNING: TriangleAlert,
  ERROR: X,
  GIFT: Gift,
  BELL: Bell,
  SHIELD: Shield,
  WALLET: Wallet,
  DEPOSIT: ArrowDownToLine,
  WITHDRAW: ArrowUpFromLine,
  KYC: IdCard,
  SUPPORT: Headset,
};

type Props = { iconKey: string | null | undefined; size?: number };

export const AnnouncementIcon: FC<Props> = ({ iconKey, size = 20 }) => {
  const Glyph = (iconKey && GLYPHS[iconKey]) || Megaphone;
  return <Glyph size={size} aria-hidden />;
};
