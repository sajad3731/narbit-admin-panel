import type { AnnouncementImageUploadInput } from '../api/endpoints';

import { useRef, useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';

import { announcementsUploadImage } from '../api/endpoints';

// ----------------------------------------------------------------------

/**
 * Uploads one announcement image and reports progress (0–100, or `null` when
 * the browser cannot tell the total). Leaving the editor mid-upload aborts it.
 */
export const useAnnouncementImageUpload = () => {
  const [progress, setProgress] = useState<number | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const mutation = useMutation({
    mutationKey: ['announcementsUploadImage'],
    mutationFn: (input: AnnouncementImageUploadInput) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setProgress(0);
      return announcementsUploadImage(input, {
        signal: controller.signal,
        onUploadProgress: ({ loaded, total }) =>
          setProgress(total ? Math.round((loaded / total) * 100) : null),
      });
    },
    onSettled: () => setProgress(null),
  });

  return { ...mutation, progress };
};
