import { type FC } from 'react';

import { useTranslate } from 'src/locales';

interface BannerProps {}

const Banner: FC<BannerProps> = () => {
  const { t } = useTranslate('common');
  return <>Banner</>;
};

export default Banner;
