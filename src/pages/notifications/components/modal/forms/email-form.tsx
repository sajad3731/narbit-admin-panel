import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import {
  EMAIL_HERO_OPTIONS,
  EmailTemplateVariant,
  OTP_HERO_URL,
  resolveEmailAssetUrl,
} from '@/domains/notification-configs/email/email-template';
import type { MappedTemplateVariable } from '@/domains/notification-configs/mappers/notification-configs.mapper';
import { useEditorVariables } from './use-editor-variables';

interface EmailConfigFormProps {
  variables?: MappedTemplateVariable[];
}

export const EmailConfigForm: FC<EmailConfigFormProps> = ({ variables = [] }) => {
  const { t } = useTranslate();

  const { control, getValues, setValue } = useFormContext();

  const isActive = useWatch({ control, name: 'status' });
  const heroUrl = useWatch({ control, name: 'hero_url' });

  const editorVariables = useEditorVariables(variables);

  // OTP is the only frame with no body and no subtitle: the code pill sits where
  // a subtitle would, and the email is hero → divider → footer (spec §3.2, §4).
  const isOtp = heroUrl === OTP_HERO_URL;
  const heroPreview = resolveEmailAssetUrl(heroUrl);

  // `Field.Select` forwards our `onChange` over the controller's own, so the
  // value is written here. Each frame also carries a fixed variant in the design
  // (§4), so picking the template fills that in — but only while nothing is
  // chosen yet: the PM may switch it afterwards and we must not talk over that
  // choice (§7).
  const handleHeroChange = (value: string) => {
    setValue('hero_url', value, { shouldDirty: true });

    const hero = EMAIL_HERO_OPTIONS.find((option) => option.value === value);
    if (hero && !getValues('variant')) {
      setValue('variant', hero.variant, { shouldDirty: true });
    }
  };

  return (
    <Stack direction="column">
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'start',
          height: 86,
        }}
      >
        <Field.Switch name="status" label={t('activation')} />
      </Stack>
      {isActive && (
        <Stack
          direction="column"
          sx={{
            rowGap: 2,
          }}
        >
          <Field.Text name="subject" label={t('email-template.subject')} />

          <Stack direction="row" sx={{ columnGap: 2, alignItems: 'flex-start' }}>
            <Stack direction="column" sx={{ flex: 1, rowGap: 2 }}>
              <Field.Select
                name="hero_url"
                label={t('email-template.hero')}
                onChange={(event) => handleHeroChange(event.target.value)}
              >
                {EMAIL_HERO_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {t(`email-template.heroes.${option.labelKey}`)}
                  </MenuItem>
                ))}
              </Field.Select>
              <Field.Select name="variant" label={t('email-template.variant')}>
                {Object.values(EmailTemplateVariant).map((variant) => (
                  <MenuItem key={variant} value={variant}>
                    {t(`email-template.variants.${variant}`)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Stack>
            {/* The illustration is fixed per template and not editable here — it
                is shown so the PM can tell the 15 frames apart by sight. */}
            {heroPreview && (
              <Box
                component="img"
                src={heroPreview}
                alt=""
                sx={{
                  width: 180,
                  height: 120,
                  objectFit: 'cover',
                  borderRadius: 1,
                  bgcolor: 'background.neutral',
                }}
              />
            )}
          </Stack>

          {/* Title and subtitle render over the hero gradient, so they cannot
              come from the markdown body (spec §3.2). */}
          <Field.Text name="title" label={t('email-template.title')} />
          {isOtp ? (
            <Field.Text name="code" label={t('email-template.code')} />
          ) : (
            <Field.Text name="subtitle" label={t('email-template.subtitle')} />
          )}

          {/* Markdown, not HTML: the editor strips everything an email template
              needs when it is in HTML mode, and markdown is its native storage
              format so tables and variable chips round-trip exactly (spec §2). */}
          <Field.Editor
            fullItem
            format="markdown"
            name="message"
            placeholder={t('email-template.body')}
            helperText={isOtp ? t('email-template.body-otp-hint') : undefined}
            variables={editorVariables}
            sx={{ maxHeight: 480 }}
          />
        </Stack>
      )}
    </Stack>
  );
};
