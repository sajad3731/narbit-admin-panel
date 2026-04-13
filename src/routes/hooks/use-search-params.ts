import { useMemo } from 'react';
import { useSearchParams as _useSearchParams } from 'react-router';

// ----------------------------------------------------------------------

export const useSearchParams = () => {
  const [searchParams] = _useSearchParams();

  return useMemo(() => searchParams, [searchParams]);
};
