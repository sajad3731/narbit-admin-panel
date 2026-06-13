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
import { SideChipMapper, TradeStatusChipMapper } from 'src/constants/chips';

import { ShowCurrency } from 'src/components/show-currency';
import { TChip } from 'src/components/translated-chip';

import { AttemptsSection } from './attempts-section';
import { SettlementSection } from './settlement-section';
import { marketLabel } from './detail-shared';
import { DetailRow } from 'src/components/detail-row';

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
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <TChip size="small" {...SideChipMapper[child.side]} />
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
            <ShowCurrency
              value={child.settlement?.mismatchAmount}
              currencyType={child.mismatchCurrency}
              typographyProps={{
                variant: 'caption',
                sx: { color: signedAmountSxColor(child.mismatchSignedNumber) },
              }}
            />
          ) : null}
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        <Stack
          direction="column"
          divider={<Divider />}
          sx={{
            rowGap: 1.5,
          }}
        >
          <Stack
            direction="column"
            sx={{
              rowGap: 1,
            }}
          >
            <DetailRow
              label={t('input-amount')}
              value={
                <ShowCurrency
                  value={child.inputAmount}
                  currencyType={inputCurrency}
                  typographyProps={{ variant: 'caption' }}
                />
              }
            />
            <DetailRow
              label={t('output-amount')}
              value={
                <ShowCurrency
                  value={child.outputAmount}
                  currencyType={child.mismatchCurrency}
                  typographyProps={{ variant: 'caption' }}
                />
              }
            />
            <DetailRow
              label={t('applied-price')}
              value={
                <ShowCurrency
                  value={child.appliedPrice}
                  currencyType={child.quoteCurrency}
                  typographyProps={{ variant: 'caption' }}
                />
              }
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
