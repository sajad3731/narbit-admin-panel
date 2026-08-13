import type { MappedTemplateVariable } from '@/domains/notification-configs/mappers/notification-configs.mapper';
import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Stack } from '@mui/material';

import { useSendNotificationConfigsMattermostTest } from '@/domains/notification-configs/mattermost/hooks/useSendNotificationConfigsMattermostTest';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { useEditorVariables } from './use-editor-variables';

interface MattermostConfigFormProps {
  variables?: MappedTemplateVariable[];
  /** The tail of the saved webhook — all the API ever discloses of it. */
  webhookUrlMasked?: string | null;
}

export const MattermostConfigForm: FC<MattermostConfigFormProps> = ({
  variables = [],
  webhookUrlMasked,
}) => {
  const { t } = useTranslate();
  const { t: m } = useTranslate('messages');

  const { control } = useFormContext();

  const isActive = useWatch({ control, name: 'status' });
  const id = useWatch({ control, name: 'id' });

  const editorVariables = useEditorVariables(variables);

  const { mutate: sendTest, isPending: isTesting } = useSendNotificationConfigsMattermostTest(
    () => {
      toast.success(m('notifications.mattermost-test-success'));
    }
  );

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
        {/* Whether the webhook still works can only be told by posting through
            it, and that needs a config the backend already holds. */}
        {id && (
          <Can perm={PERM.notificationSendMattermostConfigTest}>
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
            name="webhook_url"
            label={t('webhook-url')}
            // A saved url is never sent back, so the field starts empty and an
            // empty field on save means "keep the one already stored".
            placeholder={webhookUrlMasked ?? undefined}
            helperText={webhookUrlMasked ? t('webhook-url-keep-hint') : undefined}
            slotProps={{ htmlInput: { dir: 'ltr' } }}
          />
          <Field.Text name="channel" label={t('mattermost-channel')} />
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
