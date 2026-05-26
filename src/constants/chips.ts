import type { ChipProps } from '@mui/material/Chip';
import type {
  OTCTradeStatusType,
  UserActivationStatusType,
  SrcModelsTypesEnumsActivationStatusType,
  KYCAssessStatusType,
} from 'src/api/generated/api';

export const TradeStatusChipMapper: Record<
  OTCTradeStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  INITIAL: { label: 'trade-status.INITIAL', color: 'info' },
  SENT: { label: 'trade-status.SENT', color: 'warning' },
  COMPLETED: { label: 'trade-status.COMPLETED', color: 'success' },
  AWAITING_FULFILLMENT: { label: 'trade-status.AWAITING_FULFILLMENT', color: 'secondary' },
  INCOMPLETE: { label: 'trade-status.INCOMPLETE', color: 'error' },
};

export const NotificationStatusChipMapper: Record<
  SrcModelsTypesEnumsActivationStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  ACTIVE: { label: 'active', color: 'success' },
  INACTIVE: { label: 'not-active', color: 'error' },
};

export const UserActivationStatusChipMapper: Record<
  UserActivationStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  ACTIVE: { label: 'user-status.active', color: 'success' },
  INACTIVE: { label: 'user-status.inactive', color: 'warning' },
  BLOCKED: { label: 'user-status.blocked', color: 'error' },
};

export const KycAccessStatusChipMapper: Record<
  KYCAssessStatusType,
  Pick<ChipProps, 'color' | 'label'>
> = {
  APPROVED: { label: 'user-status.active', color: 'success' },
  PENDING: { label: 'user-status.inactive', color: 'warning' },
  REJECTED: { label: 'user-status.blocked', color: 'error' },
};

export const BooleanChipMapper: Record<string, Pick<ChipProps, 'color' | 'label'>> = {
  true: { label: 'active', color: 'success' },
  false: { label: 'not-active', color: 'error' },
};
