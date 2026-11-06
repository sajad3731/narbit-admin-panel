// @vitest-environment jsdom
import type { ReactNode } from 'react';
import type * as Locales from '@/locales';
import type * as Api from '@/api/generated/api';
import type { RuleParamSpec } from '@/domains/announcements/utils/rule-catalog';
import type { CampaignLookup } from '@/domains/announcements/hooks/useAnnouncementCampaigns';

import userEvent from '@testing-library/user-event';
import { it, vi, expect, describe, afterEach } from 'vitest';
import { AdapterDateFnsJalali } from '@mui/x-date-pickers/AdapterDateFnsJalali';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, render, cleanup, waitFor, renderHook, within } from '@testing-library/react';

import { createTheme, ThemeProvider } from '@mui/material/styles';

import { normalizeRuleCatalog } from '@/domains/announcements/utils/rule-catalog';
import { useCampaignLookup } from '@/domains/announcements/hooks/useAnnouncementCampaigns';
import {
  createLeaf,
  withParam,
  withField,
  createGroup,
} from '@/domains/announcements/utils/rule-tree';
import {
  CAMPAIGN_UUID,
  ACTIVITY_CATALOG_RESPONSE,
} from '@/domains/announcements/__tests__/fixtures';

import { toWriteDTO } from '../form-mapper';
import { announcementDefaultValues } from '../schema';
import { PreviewCount } from '../components/rule-builder/preview-count';
import { ParamInput, DateFilterInput } from '../components/rule-builder/param-inputs';

// ----------------------------------------------------------------------
// One renderer per catalog param type, driven only by the catalog entry.

const previewCount = vi.hoisted(() => vi.fn());
const getCampaignOptions = vi.hoisted(() => vi.fn());
const getCampaign = vi.hoisted(() => vi.fn());

vi.mock('@/domains/announcements/api/endpoints', () => ({
  announcementsPreviewAudienceCount: previewCount,
  announcementsGetCampaignOptions: getCampaignOptions,
}));

vi.mock('@/api/generated/api', async (importOriginal) => ({
  ...(await importOriginal<typeof Api>()),
  marketingGetCampaign: getCampaign,
}));

// Keys come back as text, so assertions do not depend on the copy.
vi.mock('@/locales', async (importOriginal) => ({
  ...(await importOriginal<typeof Locales>()),
  useTranslate: () => ({ t: (key: string) => key }),
}));

vi.mock('@/lib/keycloak', () => ({ default: { isTokenExpired: () => false } }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const catalog = normalizeRuleCatalog(ACTIVITY_CATALOG_RESPONSE);
const param = (field: string, name: string) =>
  catalog.get(field)!.params.find((p) => p.name === name)!;

const queryClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

const wrap = (ui: ReactNode) => (
  <QueryClientProvider client={queryClient()}>
    <ThemeProvider theme={createTheme({ cssVariables: true })}>
      <LocalizationProvider dateAdapter={AdapterDateFnsJalali}>{ui}</LocalizationProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

const renderParam = (
  spec: RuleParamSpec,
  value: unknown,
  extra: { required?: boolean; campaigns?: CampaignLookup } = {}
) => {
  const onChange = vi.fn();
  render(
    wrap(
      <ParamInput
        param={spec}
        value={value as never}
        required={extra.required ?? spec.required}
        campaigns={extra.campaigns}
        onChange={onChange}
      />
    )
  );
  return onChange;
};

// ----------------------------------------------------------------------

describe('enum, multi choice', () => {
  it('shows the suggestion as editable and clears to "any"', async () => {
    const onChange = renderParam(param('crypto_deposit', 'status_types'), ['CREDITED']);

    expect(screen.getByText('واریزشده')).toBeTruthy();
    expect(screen.getByText('announcement.rule.suggested-help')).toBeTruthy();

    await userEvent.click(screen.getByLabelText('Clear'));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('says "any" while empty', () => {
    renderParam(param('crypto_deposit', 'status_types'), []);
    expect(screen.getByPlaceholderText('announcement.rule-any.status_types')).toBeTruthy();
    expect(screen.queryByText('announcement.rule.suggested-help')).toBeNull();
  });

  it('adds a picked option', async () => {
    const onChange = renderParam(param('crypto_deposit', 'currency_types'), []);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(await screen.findByRole('option', { name: /^تتر/ }));
    expect(onChange).toHaveBeenLastCalledWith(['USDT']);
  });
});

describe('enum, single choice', () => {
  it('renders few options as a toggle with the default shown as chosen', async () => {
    const onChange = renderParam(param('campaign_membership', 'membership'), '');

    const participant = screen.getByRole('button', { name: 'شرکت‌کننده' });
    expect(participant.getAttribute('aria-pressed')).toBe('true');

    // Clicking the default makes it explicit; the other option switches.
    await userEvent.click(participant);
    expect(onChange).toHaveBeenLastCalledWith('PARTICIPANT');
    await userEvent.click(screen.getByRole('button', { name: 'مخاطب' }));
    expect(onChange).toHaveBeenLastCalledWith('AUDIENCE');
  });

  it('renders many options as a select that shows the server default', () => {
    const metric = param('crypto_deposit', 'metric');
    renderParam({ ...metric, options: [...metric.options, { value: 'X', label: 'X' }] }, '');
    expect(screen.getByText('announcement.rule.default-placeholder')).toBeTruthy();
  });
});

describe('market', () => {
  const market = param('otc_trade', 'markets');

  it('adds an empty base/quote row', async () => {
    const onChange = renderParam(market, []);
    expect(screen.getByText(/announcement.rule-any.markets/)).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'announcement.rule.add-market' }));
    expect(onChange).toHaveBeenLastCalledWith([
      { base_currency_type: '', quote_currency_type: '' },
    ]);
  });

  it('removes a row', async () => {
    const onChange = renderParam(market, [
      { base_currency_type: 'BTC', quote_currency_type: 'USDT' },
    ]);
    expect(screen.getByDisplayValue('بیت‌کوین')).toBeTruthy();
    expect(screen.getByDisplayValue('تتر')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'announcement.rule.remove' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});

describe('campaign picker', () => {
  const RUNNING = {
    campaign_uuid: 'aaaaaaaa-0000-4000-8000-000000000001',
    name: 'کمپین جاری',
    campaign_type: 'GIFT_CODE',
    started_at: '2026-10-01T00:00:00+03:30',
    ended_at: '2026-12-01T00:00:00+03:30',
  };
  const ENDED = {
    campaign_uuid: CAMPAIGN_UUID,
    name: 'جشنواره پاییز',
    campaign_type: 'REFERRAL',
    started_at: '2026-08-01T00:00:00+03:30',
    ended_at: '2026-09-01T00:00:00+03:30',
  };

  it('loads a saved campaign that is no longer running by uuid', async () => {
    getCampaignOptions.mockResolvedValue({ items: [RUNNING] });
    getCampaign.mockResolvedValue({ ...ENDED, status_type: 'FINISHED' });

    const { result } = renderHook(() => useCampaignLookup([CAMPAIGN_UUID]), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient()}>{children}</QueryClientProvider>
      ),
    });

    await waitFor(() => expect(result.current.byUuid.get(CAMPAIGN_UUID)?.name).toBe(ENDED.name));
    expect(getCampaign).toHaveBeenCalledWith(CAMPAIGN_UUID, expect.anything());
    expect(result.current.byUuid.get(CAMPAIGN_UUID)?.ended).toBe(true);
    expect(result.current.byUuid.get(RUNNING.campaign_uuid)?.ended).toBe(false);
  });

  it('shows the ended campaign by name with an "ended" tag', async () => {
    const lookup: CampaignLookup = {
      options: [RUNNING],
      optionsLoading: false,
      byUuid: new Map([
        [RUNNING.campaign_uuid, { ...RUNNING, ended: false }],
        [CAMPAIGN_UUID, { ...ENDED, ended: true }],
      ]),
      loading: new Set(),
    };
    const onChange = renderParam(param('campaign_membership', 'campaign_uuid'), CAMPAIGN_UUID, {
      campaigns: lookup,
    });

    expect(screen.getByDisplayValue(ENDED.name)).toBeTruthy();
    expect(screen.getAllByText('announcement.rule.campaign-ended').length).toBeGreaterThan(0);

    // The running campaign is offered with its dates; picking it replaces the ended one.
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const option = await screen.findByRole('option', { name: /کمپین جاری/ });
    expect(within(option).getByText(/–/)).toBeTruthy();
    await userEvent.click(option);
    expect(onChange).toHaveBeenLastCalledWith(RUNNING.campaign_uuid);
  });

  it('is "any campaign" while empty', () => {
    renderParam(param('campaign_membership', 'campaign_uuid'), '', {
      campaigns: { options: [], optionsLoading: false, byUuid: new Map(), loading: new Set() },
    });
    expect(screen.getByPlaceholderText('announcement.rule-any.campaign_uuid')).toBeTruthy();
  });
});

describe('numbers and dates', () => {
  it('integer: Persian digits become a number', async () => {
    const onChange = renderParam(param('user_event', 'created_within_days'), '');
    await userEvent.type(screen.getByRole('textbox'), '۷');
    expect(onChange).toHaveBeenLastCalledWith(7);
  });

  it('decimal: keeps the typed text', async () => {
    const onChange = renderParam(
      { ...param('user_event', 'created_within_days'), kind: 'decimal', min: null, max: null },
      ''
    );
    await userEvent.type(screen.getByRole('textbox'), '5');
    expect(onChange).toHaveBeenLastCalledWith('5');
  });

  it('date-time: renders a picker labelled by the param', () => {
    renderParam(param('user_event', 'created_from'), '');
    expect(screen.getAllByText('announcement.rule-param.created_from').length).toBeGreaterThan(0);
  });
});

describe('date filter', () => {
  const specs = catalog.get('user_event')!.params.filter((p) => p.name.startsWith('created_'));

  const renderFilter = (params: Record<string, unknown>) => {
    const onChange = vi.fn();
    render(wrap(<DateFilterInput params={params as never} specs={specs} onChange={onChange} />));
    return onChange;
  };

  it('starts on the form the stored params use', () => {
    renderFilter({ created_within_days: 30 });
    expect(
      screen
        .getByRole('button', { name: 'announcement.rule.date-days' })
        .getAttribute('aria-pressed')
    ).toBe('true');
    expect(screen.getByDisplayValue('30')).toBeTruthy();
  });

  it('switching to a date range clears "last N days"', async () => {
    const onChange = renderFilter({ created_within_days: 30 });
    await userEvent.click(screen.getByRole('button', { name: 'announcement.rule.date-range' }));
    expect(onChange).toHaveBeenLastCalledWith({ created_within_days: '' });
  });

  it('switching to "last N days" clears the date range', async () => {
    const onChange = renderFilter({ created_from: '2026-10-01T00:00:00+03:30' });
    await userEvent.click(screen.getByRole('button', { name: 'announcement.rule.date-days' }));
    expect(onChange).toHaveBeenLastCalledWith({ created_from: '', created_to: '' });
  });

  it('"any time" clears both forms', async () => {
    const onChange = renderFilter({ created_within_days: 30 });
    await userEvent.click(screen.getByRole('button', { name: 'announcement.rule.date-none' }));
    expect(onChange).toHaveBeenLastCalledWith({
      created_within_days: '',
      created_from: '',
      created_to: '',
    });
  });
});

// ----------------------------------------------------------------------

describe('a condition with only field, operator and value', () => {
  const minimalRule = () => {
    const spec = catalog.get('crypto_deposit')!;
    const leaf = withParam(
      { ...withField(createLeaf(), spec), operator: 'GTE', value: 3 },
      spec,
      'status_types',
      []
    ).leaf;
    return createGroup('AND', [leaf]);
  };
  const PAYLOAD = {
    op: 'AND',
    children: [{ field: 'crypto_deposit', operator: 'GTE', value: 3 }],
  };

  it('saves without any params', () => {
    const dto = toWriteDTO({
      ...announcementDefaultValues,
      audience_type: 'RULE',
      audience_rule: minimalRule(),
    });
    expect(dto.audience_rule).toEqual(PAYLOAD);
    expect(dto.audience_auto_refresh).toBe(true);
  });

  it('previews without any params', async () => {
    previewCount.mockResolvedValue({ matched_count: 42 });
    render(
      wrap(
        <PreviewCount
          rule={minimalRule()}
          catalog={catalog}
          onInvalid={vi.fn()}
          onServerErrors={vi.fn()}
        />
      )
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'announcement.preview-count.button' })
    );
    await waitFor(() => expect(previewCount).toHaveBeenCalled());
    expect(previewCount.mock.calls[0][0]).toEqual(PAYLOAD);
  });
});
