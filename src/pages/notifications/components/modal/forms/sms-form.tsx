import type { SmsConfigFormData } from 'src/types/notification-config.types';

import { useForm, FormProvider } from 'react-hook-form';

import { useTabRegistration } from '../hooks/use-tab-registration';

type Props = {
  defaultValues?: Partial<SmsConfigFormData>;
  submitFn: (data: SmsConfigFormData) => Promise<{ id: string }>;
};

export function SmsConfigForm({ defaultValues, submitFn }: Props) {
  const methods = useForm<SmsConfigFormData>({
    defaultValues: {
      phoneNumber: '',
      message: '',
      senderId: '',
      ...defaultValues,
    },
  });

  useTabRegistration<SmsConfigFormData>({
    tabKey: 'sms',
    form: methods,
    submitFn,
    isEmptyFn: (data) => !data.phoneNumber && !data.message,
  });

  return (
    <FormProvider {...methods}>
      <form>
        {/* <RHFPhoneInput name="phoneNumber" label="شماره موبایل" /> */}
        {/* <RHFTextField name="message" label="متن پیام" multiline rows={3} /> */}
      </form>
    </FormProvider>
  );
}
