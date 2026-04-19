import { useEffect, useRef } from 'react';

/**
 * Calls `loadMore` when the sentinel element scrolls into view.
 * Uses IntersectionObserver — no scroll event listeners.
 */
export function useInfiniteScroll(
  sentinelRef: React.RefObject<HTMLDivElement | null>,
  loadMore: () => void,
  hasMore: boolean,
  isLoading: boolean
): void {
  const loadMoreRef = useRef(loadMore);
  const hasMoreRef = useRef(hasMore);
  const isLoadingRef = useRef(isLoading);

  loadMoreRef.current = loadMore;
  hasMoreRef.current = hasMore;
  isLoadingRef.current = isLoading;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreRef.current && !isLoadingRef.current) {
          loadMoreRef.current();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sentinelRef]); // Only depend on the ref itself
}
