import type { MappedSearchNotificationConfigs } from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { type FC } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Stack from '@mui/material/Stack';

import { useTranslate } from 'src/locales';

import { Form, Field } from 'src/components/hook-form';

import { emailDefaultValues, getEmailFormSchema, type EmailFormValues } from './schema';

interface EmailFormProps {
  data?: MappedSearchNotificationConfigs | null;
}

export const EmailForm: FC<EmailFormProps> = ({ data }) => {
  const { t } = useTranslate();

  //   const { data } = use;

  const methods = useForm<EmailFormValues>({
    resolver: zodResolver(getEmailFormSchema(t)),
    defaultValues: emailDefaultValues,
    mode: 'onSubmit',
  });

  return (
    <Form methods={methods}>
      {t('')}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="start"
        height={86}
        border={1}
        borderColor={(tm) => tm.palette.grey[300]}
        borderRadius={1}
        px={2}
      >
        <Field.Switch name="status" label={t('activation')} />
      </Stack>
    </Form>
  );
};
