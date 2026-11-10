import type { FC, ReactNode } from 'react';
import type { AnnouncementFormValues } from '../../schema';
import type { PreviewDevice } from '../client-preview/announcement-preview-dialog';
import type { AnnouncementDetailDTO } from '@/domains/announcements/api/types';

import { useState, useCallback } from 'react';
import { Eye, BookOpen, RefreshCw } from 'lucide-react';
import { useWatch } from 'react-hook-form';

import {
  Box,
  Grid,
  Alert,
  Stack,
  Button,
  useTheme,
  AlertTitle,
  useMediaQuery,
} from '@mui/material';

import { paths } from '@/routes/paths';

import { Form } from '@/components/hook-form';
import { TChip } from '@/components/translated-chip';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { toPreviewItem } from '../../preview-item';
import { useHasUnsavedRule } from './use-unsaved';
import { AnnouncementStatusChipMapper } from '../../constants';
import { ContentSection } from './content-section';
import { ActionsSection } from './actions-section';
import { RoutesSection } from './routes-section';
import { ScheduleSection } from './schedule-section';
import { DeliverySection } from './delivery-section';
import { AudienceSection } from './audience-section';
import { EditorActionBar } from './editor-action-bar';
import { EditorSectionNav } from './editor-section-nav';
import { useAnnouncementEditor } from './use-announcement-editor';
import { LivePreviewCard } from '../client-preview/live-preview-card';
import { useLivePreviewContent } from '../client-preview/use-preview-content';
import { AnnouncementGuideDialog } from '../guide/announcement-guide-dialog';
import { AnnouncementPreviewDialog } from '../client-preview/announcement-preview-dialog';

// ----------------------------------------------------------------------

type Props = {
  detail?: AnnouncementDetailDTO;
  refetchDetail?: () => Promise<{ data?: AnnouncementDetailDTO }>;
};

/**
 * One form for create and edit. Desktop: the numbered sections on the left,
 * a sticky rail with the live preview and a section map on the right.
 * Narrower screens drop the rail; the preview moves into the content section.
 */
export const AnnouncementEditor: FC<Props> = ({ detail, refetchDetail }) => {
  const editor = useAnnouncementEditor(detail, refetchDetail);
  const { t, methods } = editor;
  const [guideOpen, setGuideOpen] = useState(false);
  const [preview, setPreview] = useState<PreviewDevice | null>(null);
  // Admins mostly work on desktop: there the actions sit in the side rail;
  // narrower screens get a sticky footer instead.
  const isDesktop = useMediaQuery(useTheme().breakpoints.up('lg'));

  const actionBar = (layout: 'rail' | 'bar') => (
    <EditorActionBar
      layout={layout}
      detail={detail}
      saving={editor.saving}
      statusPending={editor.statusPending}
      onStatus={editor.runStatus}
      onPreview={() => setPreview('desktop')}
    />
  );

  return (
    <Box>
      <CustomBreadcrumbs
        heading={
          detail
            ? detail.title || t(`announcement.type.${detail.announcement_type}`)
            : t('announcement.create')
        }
        links={[
          { name: t('announcement.title'), href: paths.announcements.root },
          { name: detail ? t('announcement.actions.edit') : t('announcement.create') },
        ]}
        action={
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            {detail && !isDesktop && (
              <TChip {...AnnouncementStatusChipMapper[detail.status_type]} variant="soft" />
            )}
            <Button
              variant="text"
              color="inherit"
              startIcon={<BookOpen size={16} />}
              onClick={() => setGuideOpen(true)}
            >
              {t('announcement.guide.open')}
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Eye size={16} />}
              onClick={() => setPreview('desktop')}
            >
              {t('announcement.preview.expand')}
            </Button>
          </Stack>
        }
        sx={{ my: 3 }}
      />

      {editor.conflict && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          role="alert"
          action={
            <Stack direction="row" spacing={1}>
              <Button color="inherit" size="small" onClick={editor.dismissConflict}>
                {t('announcement.conflict.keep')}
              </Button>
              <Button
                color="inherit"
                size="small"
                variant="outlined"
                startIcon={<RefreshCw size={14} />}
                onClick={editor.reloadFromServer}
              >
                {t('announcement.conflict.reload')}
              </Button>
            </Stack>
          }
        >
          <AlertTitle>{t('announcement.conflict.title')}</AlertTitle>
          {t('announcement.conflict.body')}
        </Alert>
      )}

      <Form methods={methods} onSubmit={editor.onSubmit}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <EditorSections detail={detail} editor={editor} onExpandPreview={setPreview} />
          </Grid>
          {isDesktop && (
            <Grid size={{ lg: 4 }}>
              <EditorRail actions={actionBar('rail')} onExpandPreview={setPreview} />
            </Grid>
          )}
        </Grid>
        {!isDesktop && actionBar('bar')}
        <EditorPreviewDialog device={preview} onClose={() => setPreview(null)} />
      </Form>

      <AnnouncementGuideDialog open={guideOpen} onClose={() => setGuideOpen(false)} />
    </Box>
  );
};

// ----------------------------------------------------------------------
// Inside <Form>, so these can read the form context.

const EditorRail: FC<{
  actions: ReactNode;
  onExpandPreview: (device: PreviewDevice) => void;
}> = ({ actions, onExpandPreview }) => {
  const content = useLivePreviewContent();

  return (
    <Stack
      spacing={2}
      sx={{
        position: 'sticky',
        top: 88,
        // Taller than the viewport would hide the section map; scroll inside instead.
        maxHeight: 'calc(100vh - 104px)',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        pb: 1,
        '& > *': { flexShrink: 0 },
      }}
    >
      {actions}
      <LivePreviewCard content={content} onExpand={onExpandPreview} />
      <EditorSectionNav />
    </Stack>
  );
};

const EditorPreviewDialog: FC<{ device: PreviewDevice | null; onClose: () => void }> = ({
  device,
  onClose,
}) => {
  const content = useLivePreviewContent();
  const [scope, routes] = useWatch<AnnouncementFormValues, ['route_scope_type', 'routes']>({
    name: ['route_scope_type', 'routes'],
  });
  const firstRoute = scope === 'SPECIFIC' ? routes?.[0] : undefined;
  const path = firstRoute?.sample_path || firstRoute?.path_pattern || '/';

  return (
    <AnnouncementPreviewDialog
      open={device !== null}
      onClose={onClose}
      content={content}
      path={path}
      initialDevice={device ?? 'desktop'}
    />
  );
};

const EditorSections: FC<{
  detail: AnnouncementDetailDTO | undefined;
  editor: ReturnType<typeof useAnnouncementEditor>;
  onExpandPreview: (device: PreviewDevice) => void;
}> = ({ detail, editor, onExpandPreview }) => {
  const { methods, catalog } = editor;
  const unsavedRule = useHasUnsavedRule(detail);

  const getPreviewItem = useCallback(() => {
    const values = methods.getValues() as AnnouncementFormValues;
    return toPreviewItem(values, {
      announcementId: detail?.announcement_uuid ?? null,
      contentVersion: detail?.content_version ?? null,
      imageUrl: values.image_url,
      imageAlt: values.image_alt_text,
    });
  }, [methods, detail]);

  return (
    <Stack spacing={3}>
      <ContentSection catalog={catalog} onExpandPreview={onExpandPreview} />
      <ActionsSection catalog={catalog} />
      <RoutesSection catalog={catalog} getPreviewItem={getPreviewItem} />
      <ScheduleSection />
      <DeliverySection />
      <AudienceSection
        detail={detail}
        ruleCatalog={editor.ruleCatalog}
        ruleCatalogLoading={editor.ruleCatalogLoading}
        hasUnsavedRule={unsavedRule}
        showRuleErrors={editor.showRuleErrors}
        ruleServerMessages={editor.ruleServerMessages}
        onRuleInvalid={() => editor.setShowRuleErrors(true)}
        onRuleServerErrors={editor.placeRuleErrors}
        onRuleEdited={editor.clearRuleServerErrors}
      />
    </Stack>
  );
};
