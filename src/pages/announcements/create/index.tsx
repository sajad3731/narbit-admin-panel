import type { FC } from 'react';

import { AnnouncementEditor } from '../components/editor/announcement-editor';

// ----------------------------------------------------------------------

/** Creates a DRAFT; the editor moves to the edit page once it exists. */
const CreateAnnouncementPage: FC = () => <AnnouncementEditor />;

export default CreateAnnouncementPage;
