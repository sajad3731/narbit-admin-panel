import type { FC } from 'react';

import { Grid } from '@mui/material';

import { Field } from '@/components/hook-form';

import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

const SECRET_INPUT = { htmlInput: { dir: 'ltr', spellCheck: false } } as const;

/** `prefix`: where the row sits in the form, e.g. `codes.2.` or empty for a lone code. */
export const CodeRowFields: FC<{ prefix?: string }> = ({ prefix = '' }) => {
  const { t } = useTranslate('common');

  return (
    <>
      <Grid size={{ xs: 12, md: 4 }}>
        <Field.Text
          name={`${prefix}code`}
          label={t('gift-card.fields.code')}
          autoComplete="off"
          slotProps={SECRET_INPUT}
        />
      </Grid>
      <Grid size={{ xs: 6, md: 2 }}>
        <Field.Text
          name={`${prefix}pin`}
          label={t('gift-card.fields.pin')}
          autoComplete="off"
          slotProps={SECRET_INPUT}
        />
      </Grid>
      <Grid size={{ xs: 6, md: 3 }}>
        <Field.Text
          name={`${prefix}link`}
          label={t('gift-card.fields.link')}
          autoComplete="off"
          slotProps={SECRET_INPUT}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 3 }} className="ss02">
        <Field.DatePicker name={`${prefix}expires_at`} label={t('gift-card.fields.expires-at')} />
      </Grid>
    </>
  );
};
