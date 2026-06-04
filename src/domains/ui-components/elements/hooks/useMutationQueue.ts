import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';

type MutationTask<T = any> = {
  id: string;
  execute: () => Promise<T>;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
};

export const useMutationQueue = () => {
  const queryClient = useQueryClient();
  const queueRef = useRef<MutationTask[]>([]);
  const isProcessingRef = useRef(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const processQueue = useCallback(async () => {
    if (isProcessingRef.current || queueRef.current.length === 0) return;

    isProcessingRef.current = true;
    setIsProcessing(true);

    let hasSuccessfulMutation = false;

    while (queueRef.current.length > 0) {
      const task = queueRef.current.shift()!;

      try {
        const result = await task.execute();
        task.onSuccess?.(result);
        hasSuccessfulMutation = true;
      } catch (error) {
        console.error(`Mutation ${task.id} failed:`, error);
        task.onError?.(error as Error);
      }
    }

    // Invalidate فقط یک بار در انتهای صف (اگر حداقل یک mutation موفق بوده)
    if (hasSuccessfulMutation) {
      await queryClient.invalidateQueries({
        predicate: (query) =>
          typeof query.queryKey[0] === 'string' &&
          query.queryKey[0].includes('/ui-component-configs'),
      });
    }

    isProcessingRef.current = false;
    setIsProcessing(false);
  }, [queryClient]);

  const enqueue = useCallback(
    <T>(task: MutationTask<T>) => {
      queueRef.current.push(task);
      processQueue();
    },
    [processQueue]
  );

  const clear = useCallback(() => {
    queueRef.current = [];
  }, []);

  return {
    enqueue,
    clear,
    isProcessing,
    queueLength: queueRef.current.length,
  };
};
