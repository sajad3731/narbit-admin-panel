import type { FC, KeyboardEvent } from 'react';

import { useId, useRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Bold, Link2, List, Italic, Strikethrough } from 'lucide-react';

import {
  Box,
  Stack,
  Divider,
  Tooltip,
  FormLabel,
  TextField,
  IconButton,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { DESCRIPTION_MAX_LENGTH } from '@/domains/announcements/utils/markdown-rules';

// ----------------------------------------------------------------------
// A plain textarea with a five-button toolbar — exactly the syntax the spec
// allows (bold, italic, strike, list, link). A rich-text editor would let
// admins produce headings, images and HTML the renderer then strips.

type Edit = { value: string; selection: [number, number] };

const wrap = (
  value: string,
  start: number,
  end: number,
  marker: string,
  fallback: string
): Edit => {
  const selected = value.slice(start, end) || fallback;
  return {
    value: value.slice(0, start) + marker + selected + marker + value.slice(end),
    selection: [start + marker.length, start + marker.length + selected.length],
  };
};

const toggleList = (value: string, start: number, end: number): Edit => {
  const lineStart = value.lastIndexOf('\n', start - 1) + 1;
  const lineEnd = value.indexOf('\n', end) === -1 ? value.length : value.indexOf('\n', end);
  const lines = value.slice(lineStart, lineEnd).split('\n');
  const isList = lines.every((line) => line.startsWith('- '));
  const next = lines.map((line) => (isList ? line.slice(2) : `- ${line}`)).join('\n');
  return {
    value: value.slice(0, lineStart) + next + value.slice(lineEnd),
    selection: [lineStart, lineStart + next.length],
  };
};

const insertLink = (value: string, start: number, end: number, fallback: string): Edit => {
  const text = value.slice(start, end) || fallback;
  const url = 'https://';
  const snippet = `[${text}](${url})`;
  const urlStart = start + text.length + 3;
  return {
    value: value.slice(0, start) + snippet + value.slice(end),
    selection: [urlStart, urlStart + url.length],
  };
};

// ----------------------------------------------------------------------

type Props = { name: string; label: string };

export const MarkdownField: FC<Props> = ({ name, label }) => {
  const { t } = useTranslate('common');
  const { control } = useFormContext();
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const inputId = useId();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const value: string = field.value ?? '';

        const apply = (make: (v: string, s: number, e: number) => Edit) => {
          const el = inputRef.current;
          const start = el?.selectionStart ?? value.length;
          const end = el?.selectionEnd ?? value.length;
          const edit = make(value, start, end);
          field.onChange(edit.value);
          requestAnimationFrame(() => {
            el?.focus();
            el?.setSelectionRange(...edit.selection);
          });
        };

        const tools = [
          {
            key: 'bold',
            icon: Bold,
            run: () => apply((v, s, e) => wrap(v, s, e, '**', t('announcement.markdown.sample'))),
          },
          {
            key: 'italic',
            icon: Italic,
            run: () => apply((v, s, e) => wrap(v, s, e, '*', t('announcement.markdown.sample'))),
          },
          {
            key: 'strike',
            icon: Strikethrough,
            run: () => apply((v, s, e) => wrap(v, s, e, '~~', t('announcement.markdown.sample'))),
          },
          { key: 'list', icon: List, run: () => apply(toggleList) },
          {
            key: 'link',
            icon: Link2,
            run: () =>
              apply((v, s, e) => insertLink(v, s, e, t('announcement.markdown.link-text'))),
          },
        ];

        const onKeyDown = (event: KeyboardEvent) => {
          if (!(event.metaKey || event.ctrlKey)) return;
          const tool = { b: 'bold', i: 'italic', k: 'link' }[event.key.toLowerCase()];
          if (!tool) return;
          event.preventDefault();
          tools.find((x) => x.key === tool)?.run();
        };

        return (
          <Box>
            {/* Above the toolbar, not floating: a shrunk label would sit on the
                seam between toolbar and textarea. */}
            <FormLabel
              htmlFor={inputId}
              required
              error={!!error}
              sx={{
                display: 'block',
                mb: 1,
                typography: 'subtitle2',
                color: error ? 'error.main' : 'text.primary',
              }}
            >
              {label}
            </FormLabel>
            <Stack
              direction="row"
              sx={{
                px: 1,
                py: 0.5,
                alignItems: 'center',
                border: 1,
                borderBottom: 0,
                borderColor: error ? 'error.main' : 'divider',
                borderRadius: '8px 8px 0 0',
              }}
            >
              <Stack direction="row" role="toolbar" aria-label={t('announcement.markdown.toolbar')}>
                {tools.map(({ key, icon: Icon, run }) => (
                  <Tooltip key={key} title={t(`announcement.markdown.${key}`)}>
                    <IconButton
                      size="small"
                      aria-label={t(`announcement.markdown.${key}`)}
                      onClick={run}
                    >
                      <Icon size={16} />
                    </IconButton>
                  </Tooltip>
                ))}
              </Stack>
              <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('announcement.markdown.hint')}
              </Typography>
            </Stack>
            <TextField
              {...field}
              value={value}
              inputRef={(el) => {
                inputRef.current = el;
                field.ref(el);
              }}
              onKeyDown={onKeyDown}
              id={inputId}
              required
              fullWidth
              multiline
              minRows={6}
              maxRows={16}
              error={!!error}
              helperText={
                <Stack component="span" direction="row" sx={{ justifyContent: 'space-between' }}>
                  <span>{error?.message ?? t('announcement.markdown.helper')}</span>
                  <Box
                    component="span"
                    className="ss02"
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {value.length}/{DESCRIPTION_MAX_LENGTH}
                  </Box>
                </Stack>
              }
              slotProps={{
                htmlInput: { maxLength: DESCRIPTION_MAX_LENGTH + 500 },
                formHelperText: { component: 'div' } as never,
              }}
              sx={{
                '& .MuiOutlinedInput-root': { borderTopLeftRadius: 0, borderTopRightRadius: 0 },
              }}
            />
          </Box>
        );
      }}
    />
  );
};
