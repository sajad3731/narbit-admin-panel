import { type FC } from 'react';

import { useTranslate } from 'src/locales';

interface BannersProps {}

const Banners: FC<BannersProps> = () => {
  const { t } = useTranslate('common');
  return <>Banners</>;
};

export default Banners;
