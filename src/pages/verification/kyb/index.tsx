import { type FC } from 'react';

import { useTranslate } from '@/locales';

const KYB: FC = () => {
  // =============== STATES =============== //

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');

  return <div>KYB</div>;
};

export default KYB;
