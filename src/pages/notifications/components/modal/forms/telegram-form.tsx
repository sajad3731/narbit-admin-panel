import type { MappedTemplateVariable } from '@/domains/notification-configs/mappers/notification-configs.mapper';
import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Stack } from '@mui/material';

import { useSendNotificationConfigsTelegramTest } from '@/domains/notification-configs/telegram/hooks/useSendNotificationConfigsTelegramTest';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { useEditorVariables } from './use-editor-variables';

interface TelegramConfigFormProps {
  variables?: MappedTemplateVariable[];
}

export const TelegramConfigForm: FC<TelegramConfigFormProps> = ({ variables = [] }) => {
  const { t } = useTranslate();
  const { t: m } = useTranslate('messages');

  const { control } = useFormContext();

  const isActive = useWatch({ control, name: 'status' });
  const id = useWatch({ control, name: 'id' });

  const editorVariables = useEditorVariables(variables);

  const { mutate: sendTest, isPending: isTesting } = useSendNotificationConfigsTelegramTest(() => {
    toast.success(m('notifications.telegram-test-success'));
  });

  return (
    <Stack direction="column">
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 86,
        }}
      >
        <Field.Switch name="status" label={t('activation')} />
        {/* The test posts through the saved config, so it needs one the backend
            already holds. */}
        {id && (
          <Can perm={PERM.notificationSendTelegramConfigTest}>
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              loading={isTesting}
              onClick={() => {
                sendTest(id);
              }}
            >
              {t('send-test-message')}
            </Button>
          </Can>
        )}
      </Stack>
      {isActive && (
        <Stack
          direction="column"
          sx={{
            rowGap: 2,
          }}
        >
          <Field.Text
            name="chat_id"
            label={t('telegram-chat-id')}
            slotProps={{ htmlInput: { dir: 'ltr' } }}
          />
          <Field.Text
            name="message_thread_id"
            label={t('telegram-thread-id')}
            helperText={t('telegram-thread-id-hint')}
            slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'numeric' } }}
          />
          <Field.Editor
            name="message"
            placeholder={t('message-text')}
            variables={editorVariables}
          />
        </Stack>
      )}
    </Stack>
  );
};
