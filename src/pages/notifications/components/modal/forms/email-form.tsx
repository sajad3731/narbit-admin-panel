import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';

import { useTranslate } from '@/locales';

import { EMAIL_HERO, EMAIL_VARIANT } from '@/constants/selects';

import { Field } from '@/components/hook-form';

import type { MappedTemplateVariable } from '@/domains/notification-configs/mappers/notification-configs.mapper';
import { useEditorVariables } from './use-editor-variables';

interface EmailConfigFormProps {
  variables?: MappedTemplateVariable[];
}

export const EmailConfigForm: FC<EmailConfigFormProps> = ({ variables = [] }) => {
  const { t } = useTranslate();

  const { watch } = useFormContext();

  const isActive = watch('status');
  const isHtml = watch('isHtml');
  const heroUrl = watch('hero_url');
  // A stored hero outside the fixed fifteen — a versioned re-export
  // (`hero-otp.v2.png`, cdn/README.md §4) or a full-URL override — would leave
  // the select blank and unchangeable back to itself, so it gets its own option.
  const isCustomHero = !!heroUrl && !EMAIL_HERO.some(({ value }) => value === heroUrl);

  const editorVariables = useEditorVariables(variables);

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
          {/* `subject` is the envelope subject line and the document <title>.
              The hero heading pair below is a different thing entirely, which is
              why neither is labelled just "title"
              (docs/email-notification-templates.md §3.2). */}
          <Field.Text name="subject" label={t('email-subject')} />
          {/* Title, subtitle and the OTP code all render inside the hero, over
              the illustration — markdown cannot place text over a background, so
              they are their own fields rather than part of the body. */}
          <Field.Text name="title" label={t('hero-title')} helperText={t('hero-title-helper')} />
          <Field.Text name="subtitle" label={t('hero-subtitle')} />
          {/* Only the OTP template fills this. `NotificationType` has no flag
              marking which of its events is an OTP, so the field is always
              offered rather than guessed at. */}
          <Field.Text name="code" label={t('hero-code')} helperText={t('hero-code-helper')} />
          {/* Authoring metadata: it records which badge the chosen illustration
              carries, and drives nothing at render time — the badge is baked into
              the JPG and the hero gradient is brand orange in every variant
              (docs/email-notification-templates.md §5.4.1). It sits above the
              illustration select because it is what the author decides first. */}
          <Field.Select
            name="variant"
            label={t('email-variant')}
            helperText={t('email-variant-helper')}
          >
            {EMAIL_VARIANT.map(({ value, label }) => (
              <MenuItem key={value} value={value}>
                {t(label)}
              </MenuItem>
            ))}
          </Field.Select>
          {/* A fixed set of fifteen: one illustration per template, exported and
              published under `cdn/hero/`. The value is the short path the shell
              resolves against the backend's `assets_base_url`, so the panel
              never holds a full URL. */}
          <Field.Select
            name="hero_url"
            label={t('hero-image')}
            helperText={t('hero-image-helper')}
            clearable
          >
            <MenuItem value="" sx={{ display: 'none' }} />
            {isCustomHero && <MenuItem value={heroUrl}>{heroUrl}</MenuItem>}
            {EMAIL_HERO.map(({ value, label }) => (
              <MenuItem key={value} value={value}>
                {t(label)}
              </MenuItem>
            ))}
          </Field.Select>
          {/* The editor writes in the format the record is stored in, so
              `is_html` always describes the body it is sent with. New configs
              are HTML until the backend's markdown pipeline lands
              (docs/email-notification-templates.md §6, §9 phase 4). Keyed on
              the format: extensions and parser are fixed when the editor mounts. */}
          <Field.Editor
            key={isHtml ? 'html' : 'markdown'}
            fullItem
            format={isHtml ? 'html' : 'markdown'}
            name="message"
            variables={editorVariables}
            sx={{ maxHeight: 480 }}
          />
        </Stack>
      )}
    </Stack>
  );
};
