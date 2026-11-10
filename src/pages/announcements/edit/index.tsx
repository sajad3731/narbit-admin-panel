import type { FC } from 'react';

import { Box } from '@mui/material';

import { paths } from '@/routes/paths';
import { useParams } from '@/routes/hooks';

import { useTranslate } from '@/locales';
import { useAnnouncement } from '@/domains/announcements/hooks/useAnnouncement';

import { EmptyContent } from '@/components/empty-content';
import { LoadingSection } from '@/components/loading-section';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

import { AnnouncementEditor } from '../components/editor/announcement-editor';

// ----------------------------------------------------------------------

const EditAnnouncementPage: FC = () => {
  const { t } = useTranslate('common');
  const { id } = useParams();
  const { data, isLoading, isError, refetch } = useAnnouncement(id);

  if (isLoading) return <LoadingSection show />;

  if (isError || !data) {
    return (
      <Box>
        <CustomBreadcrumbs
          links={[{ name: t('announcement.title'), href: paths.announcements.root }]}
          sx={{ my: 3 }}
        />
        <EmptyContent title={t('announcement.not-found')} />
      </Box>
    );
  }

  // Keyed by id: another announcement gets a fresh form, never a re-used one.
  return <AnnouncementEditor key={data.announcement_uuid} detail={data} refetchDetail={refetch} />;
};

export default EditAnnouncementPage;
