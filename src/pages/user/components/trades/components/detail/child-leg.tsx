import type { FC } from 'react';
import type { MappedOtcTradeDetail } from 'src/domains/otc/mappers/otc-trade-detail.mapper';

import { ChevronDown } from 'lucide-react';

import {
  Stack,
  Divider,
  Accordion,
  Typography,
  AccordionDetails,
  AccordionSummary,
} from '@mui/material';

import { signedAmountSxColor } from 'src/utils/amount-color';

import { useTranslate } from 'src/locales';
import { TradeStatusChipMapper } from 'src/constants/chips';

import { TChip } from 'src/components/translated-chip';

import { AttemptsSection } from './attempts-section';
import { SettlementSection } from './settlement-section';
import { SideChip, DetailRow, fmtAmount, marketLabel } from './detail-shared';

interface ChildLegProps {
  child: MappedOtcTradeDetail;
}

export const ChildLeg: FC<ChildLegProps> = ({ child }) => {
  const { t } = useTranslate('common');
  const isBuy = child.side === 'BUY';
  const inputCurrency = isBuy ? child.quoteCurrency : child.baseCurrency;

  return (
    <Accordion disableGutters sx={{ flex: 1, minWidth: { xs: '100%', md: 280 } }}>
      <AccordionSummary expandIcon={<ChevronDown size={16} />}>
        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
          <SideChip side={child.side} />
          <Typography variant="caption">
            {marketLabel(
              child.baseCurrency,
              child.quoteCurrency,
              child.baseCurrencyMeta,
              child.quoteCurrencyMeta
            )}
          </Typography>
          <TChip size="small" {...TradeStatusChipMapper[child.status]} />
          {child.hasSettlement ? (
            <Typography
              variant="caption"
              dir="ltr"
              sx={{ color: signedAmountSxColor(child.mismatchSignedNumber) }}
            >
              {fmtAmount(child.settlement?.mismatchAmount, child.mismatchCurrency)}
            </Typography>
          ) : null}
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        <Stack direction="column" rowGap={1.5} divider={<Divider />}>
          <Stack direction="column" rowGap={1}>
            <DetailRow
              label={t('input-amount')}
              value={fmtAmount(child.inputAmount, inputCurrency)}
            />
            <DetailRow
              label={t('output-amount')}
              value={fmtAmount(child.outputAmount, child.mismatchCurrency)}
            />
            <DetailRow
              label={t('applied-price')}
              value={fmtAmount(child.appliedPrice, child.quoteCurrency)}
            />
          </Stack>
          <SettlementSection trade={child} compact />
          <AttemptsSection
            attempts={child.attempts}
            quoteCurrency={child.quoteCurrency}
            baseCurrency={child.baseCurrency}
          />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
};
