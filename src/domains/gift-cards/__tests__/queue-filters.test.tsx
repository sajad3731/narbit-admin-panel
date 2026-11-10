// @vitest-environment jsdom
import type * as HookForm from '@/components/hook-form';
import type { QueueFiltersValues } from '@/pages/gift-cards/queue/schema';
import type { FC, PropsWithChildren } from 'react';

import { it, vi, expect, describe, afterEach } from 'vitest';
import { FormProvider, useForm } from 'react-hook-form';
import { screen, render, cleanup } from '@testing-library/react';

import { createTheme, ThemeProvider } from '@mui/material/styles';

import { QueueFilters } from '@/pages/gift-cards/queue/components/queue-filters';
import { queueFiltersDefaults } from '@/pages/gift-cards/queue/schema';

vi.mock('@/locales', () => ({
  useTranslate: () => ({ t: (key: string) => key }),
}));

// The date range needs a localization provider and plays no part here.
vi.mock('@/components/hook-form', async (importOriginal) => {
  const original = await importOriginal<typeof HookForm>();
  return { ...original, Field: { ...original.Field, DateRangePicker: () => null } };
});

const Wrapper: FC<PropsWithChildren> = ({ children }) => {
  const methods = useForm<QueueFiltersValues>({ defaultValues: queueFiltersDefaults });
  return (
    <ThemeProvider theme={createTheme()}>
      <FormProvider {...methods}>{children}</FormProvider>
    </ThemeProvider>
  );
};

describe('QueueFilters assigned-to-me guard', () => {
  afterEach(cleanup);

  const assignedToMe = () =>
    screen.getByRole<HTMLInputElement>('switch', { name: 'gift-card.queue.assigned-to-me' });

  it('disables the filter when there is no username to match', () => {
    render(<QueueFilters assignedToMeDisabled />, { wrapper: Wrapper });
    expect(assignedToMe().disabled).toBe(true);
  });

  it('leaves the filter usable otherwise', () => {
    render(<QueueFilters />, { wrapper: Wrapper });
    expect(assignedToMe().disabled).toBe(false);
  });
});
