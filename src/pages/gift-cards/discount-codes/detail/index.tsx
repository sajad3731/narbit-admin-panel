import type { GuardedTab } from '@/hooks/use-guarded-tabs';
import type { FC, ReactNode } from 'react';

import { Pencil, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  Box,
  Button,
  Card,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { EmptyContent } from '@/components/empty-content';
import { LoadingSection } from '@/components/loading-section';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import {
  useDeleteDiscountCode,
  useDiscountCode,
  useSetDiscountCodeStatus,
} from '@/domains/gift-cards/hooks/useDiscountCodes';
import { getDiscountState, getUserCapProgress } from '@/domains/gift-cards/utils/discount-rules';
import { useGuardedTabs } from '@/hooks/use-guarded-tabs';
import { useTabParam } from '@/hooks/use-tab-param';
import { useTranslate } from '@/locales';
import { NotFound } from '@/pages/error/404';
import { RouterLink } from '@/routes/components';
import { useParams, useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';
import { fNumber } from '@/utils/number';

import { DeleteConfirm } from '../../components/delete-confirm';
import { StatusSwitch } from '../../components/status-switch';
import { CodeText, DiscountStateChip, DiscountValue } from '../components/discount-bits';
import { DISCOUNT_TAB, discountEditPath } from '../utils';
import { AudienceTab } from './components/audience-tab';
import { OrdersTab } from './components/orders-tab';
import { OverviewTab } from './components/overview-tab';
import { GuideButton } from '../../components/guide/guide-button';

// ----------------------------------------------------------------------

interface StatProps {
  label: string;
  value: string;
  caption?: string;
  /** 0 to 100: how much of a cap is used up. */
  progress?: number | null;
}

const Stat: FC<StatProps> = ({ label, value, caption, progress }) => (
  <Card sx={{ p: 2.5, height: 1 }} className="ss02">
    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography variant="h4" sx={{ mt: 0.5, fontVariantNumeric: 'tabular-nums' }}>
      {value}
    </Typography>
    {typeof progress === 'number' && (
      <LinearProgress
        variant="determinate"
        value={progress}
        color={progress >= 100 ? 'error' : 'primary'}
        aria-label={label}
        sx={{ mt: 1, height: 4, borderRadius: 2 }}
      />
    )}
    {caption && (
      <Typography variant="caption" component="div" sx={{ mt: 0.75, color: 'text.secondary' }}>
        {caption}
      </Typography>
    )}
  </Card>
);

/**
 * One code: what it does, how much it has been used, who may use it and the orders
 * that did. Editing happens on its own page; the list of specific users is managed here,
 * since it only exists once the code does.
 */
const DiscountCodeDetailPage: FC = () => {
  const { t } = useTranslate('common');
  const { push } = useRouter();
  const { id = '' } = useParams();

  const { data: code, isPending, isError } = useDiscountCode(id);
  const setStatus = useSetDiscountCodeStatus();
  const remove = useDeleteDiscountCode();
  const [deleting, setDeleting] = useState(false);

  const [tab, setTab] = useTabParam(DISCOUNT_TAB.details);
  const allTabs = useMemo<GuardedTab[]>(
    () => [
      { value: DISCOUNT_TAB.details, label: t('gift-card.discount.tabs.details') },
      {
        value: DISCOUNT_TAB.audience,
        label: t('gift-card.discount.tabs.audience'),
        perm: PERM.cardServiceSearchGiftCardDiscountCodeAudience,
      },
      {
        value: DISCOUNT_TAB.orders,
        label: t('gift-card.discount.tabs.orders'),
        perm: PERM.cardServiceSearchCardServiceQueue,
      },
    ],
    [t]
  );
  const { tabs, activeTab } = useGuardedTabs(allTabs, tab);

  // The URL may name a tab this role cannot read; keep the address on what is shown.
  useEffect(() => {
    if (activeTab && activeTab !== tab) setTab(activeTab);
  }, [activeTab, tab, setTab]);

  if (isPending) return <LoadingSection show />;
  if (isError || !code) return <NotFound />;

  const deleted = code.is_deleted;
  const capProgress = getUserCapProgress(code);

  const confirmDelete = async () => {
    try {
      await remove.mutateAsync(id);
      toast.success(t('gift-card.delete.done'));
      push(paths.giftCards.discountCodes);
    } catch {
      // the axios interceptor toasts
      setDeleting(false);
    }
  };

  const panels: Record<string, ReactNode> = {
    [DISCOUNT_TAB.details]: <OverviewTab code={code} />,
    [DISCOUNT_TAB.audience]: <AudienceTab code={code} />,
    [DISCOUNT_TAB.orders]: <OrdersTab codeId={id} />,
  };

  return (
    <Stack spacing={3} sx={{ my: 3 }}>
      <CustomBreadcrumbs
        links={[
          { name: t('gift-card.discount.title'), href: paths.giftCards.discountCodes },
          { name: code.code },
        ]}
        action={<GuideButton guide="discount" initialStep="detail" />}
      />

      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          sx={{ gap: 2, justifyContent: 'space-between', alignItems: { md: 'center' } }}
        >
          <Stack spacing={1} sx={{ minWidth: 0 }}>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Typography component="h1" sx={{ display: 'contents' }}>
                <CodeText code={code.code} variant="h4" struck={deleted} />
              </Typography>
              <DiscountStateChip state={getDiscountState(code)} />
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {code.title}
            </Typography>
            <DiscountValue code={code} />
          </Stack>

          {!deleted && (
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <StatusSwitch
                status={code.status_type}
                perm={PERM.cardServiceSetGiftCardDiscountCodeStatus}
                disabled={setStatus.isPending}
                onChange={(status_type) => setStatus.mutate({ id, status_type })}
              />
              <Can perm={PERM.cardServiceUpdateGiftCardDiscountCode}>
                <Button
                  component={RouterLink}
                  href={discountEditPath(id)}
                  variant="outlined"
                  color="inherit"
                  startIcon={<Pencil size={16} />}
                >
                  {t('gift-card.actions.edit')}
                </Button>
              </Can>
              <Can perm={PERM.cardServiceDeleteGiftCardDiscountCode}>
                <Button
                  variant="soft"
                  color="error"
                  startIcon={<Trash2 size={16} />}
                  onClick={() => setDeleting(true)}
                >
                  {t('gift-card.actions.delete')}
                </Button>
              </Can>
            </Stack>
          )}
        </Stack>
      </Paper>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Stat
            label={t('gift-card.discount.stats.orders')}
            value={fNumber(code.used_count)}
            caption={t('gift-card.discount.stats.orders-help')}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Stat
            label={t('gift-card.discount.stats.users')}
            value={
              code.max_users
                ? t('gift-card.discount.stats.of', {
                    used: fNumber(code.used_user_count),
                    max: fNumber(code.max_users),
                  })
                : fNumber(code.used_user_count)
            }
            progress={capProgress}
            caption={code.max_users ? undefined : t('gift-card.discount.stats.users-uncapped')}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Stat
            label={t('gift-card.discount.stats.audience')}
            value={
              code.audience_type === 'SPECIFIC'
                ? fNumber(code.audience_count)
                : t('gift-card.discount.audience.ALL')
            }
            caption={
              code.audience_type === 'SPECIFIC'
                ? t('gift-card.discount.stats.audience-help')
                : undefined
            }
          />
        </Grid>
      </Grid>

      <Box>
        <Tabs
          value={activeTab ?? false}
          onChange={(_, value: string) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          aria-label={t('gift-card.discount.tabs.label')}
          sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        >
          {tabs.map((item) => (
            <Tab
              key={item.value}
              value={item.value}
              label={item.label}
              id={`discount-tab-${item.value}`}
              aria-controls={`discount-panel-${item.value}`}
            />
          ))}
        </Tabs>
        {activeTab ? (
          <Box
            role="tabpanel"
            id={`discount-panel-${activeTab}`}
            aria-labelledby={`discount-tab-${activeTab}`}
          >
            {panels[activeTab]}
          </Box>
        ) : (
          <EmptyContent title="no-access-section" />
        )}
      </Box>

      <DeleteConfirm
        name={deleting ? code.code : null}
        loading={remove.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(false)}
      />
    </Stack>
  );
};

export default DiscountCodeDetailPage;
