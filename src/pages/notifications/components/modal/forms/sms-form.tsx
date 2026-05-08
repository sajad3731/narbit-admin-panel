import type { SmsConfigFormData } from 'src/types/notification-config.types';

import { useForm } from 'react-hook-form';

import { useTabRegistration } from '../hooks/use-tab-registration';

type Props = {
  defaultValues?: Partial<SmsConfigFormData>;
  onSubmit: (data: SmsConfigFormData) => Promise<{ id: string }>;
};

export function SmsConfigForm({ defaultValues, onSubmit }: Props) {
  const form = useForm<SmsConfigFormData>({
    defaultValues,
  });

  useTabRegistration({
    tabKey: 'SMS',
    form,
    submitFn: onSubmit,
    isEmptyFn: (d) => !d.phoneNumber && !d.message,
  });

  return null;
}
