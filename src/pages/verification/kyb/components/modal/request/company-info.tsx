import type { NationalIdLookupOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

import { Box, Collapse, Grid, IconButton, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { toJalali } from '@/utils/date';
import { fThousandSeparator } from '@/utils/number';

// ----------------------------------------------------------------------

interface CompanyInfoProps {
  /**
   * Registry data, from either source: a fresh national-id lookup on the first
   * pass, or the request detail once it has been saved. The detail is a superset
   * of the lookup output, so both render through this one shape.
   */
  registry: NationalIdLookupOutputDTOV1;
}

export const CompanyInfo: FC<CompanyInfoProps> = ({ registry }) => {
  const { t } = useTranslate('common');
  const [expanded, setExpanded] = useState(true);

  const provinceAndCity = [registry.province, registry.city].filter(Boolean).join('، ');

  const capital = fThousandSeparator(registry.registered_capital);

  // Row-major over a 2-column grid — in RTL the first item lands top-right,
  // which is the order the design lists them in.
  const fields: { label: string; value?: string | null }[] = [
    { label: t('company-name'), value: registry.name },
    { label: t('kyb.registration-number'), value: registry.registration_number },
    { label: t('kyb.company-address'), value: registry.address },
    { label: t('kyb.economic-code'), value: registry.economic_code },
    { label: t('kyb.province-and-city'), value: provinceAndCity },
    { label: t('postal-code'), value: registry.postal_code },
    { label: t('registration-date'), value: toJalali(registry.registration_date) },
    {
      label: t('kyb.legal-type'),
      value: registry.legal_type ? t(`legal-entity-types.${registry.legal_type}`) : null,
    },
    {
      label: t('kyb.activity-status'),
      value: registry.registry_activity_status_type
        ? t(`legal-registry-activity-statuses.${registry.registry_activity_status_type}`)
        : null,
    },
    { label: t('kyb.activity-status-code'), value: registry.activity_status_code },
    { label: t('kyb.activity-subject'), value: registry.activity_subject },
    {
      label: t('kyb.registered-capital'),
      value: capital ? `${capital} ${t('kyb.rial')}` : null,
    },
    { label: t('kyb.signature-authority'), value: registry.signature_authority_description },
    { label: t('kyb.share-code'), value: registry.share_code },
  ];

  return (
    <Box sx={{ bgcolor: 'background.neutral', borderRadius: 1, p: 3, width: '100%' }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle1">{t('kyb.company-info')}</Typography>
        <IconButton size="small" onClick={() => setExpanded((prev) => !prev)}>
          {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </IconButton>
      </Stack>

      <Collapse in={expanded}>
        <Grid container spacing={3} sx={{ pt: 3 }}>
          {fields.map(({ label, value }) => (
            <Grid key={label} size={{ xs: 12, sm: 6 }}>
              <Stack direction="column" sx={{ gap: 0.5 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {label}
                </Typography>
                <Typography variant="subtitle2" sx={{ wordBreak: 'break-word' }}>
                  {value || '-'}
                </Typography>
              </Stack>
            </Grid>
          ))}
        </Grid>
      </Collapse>
    </Box>
  );
};
